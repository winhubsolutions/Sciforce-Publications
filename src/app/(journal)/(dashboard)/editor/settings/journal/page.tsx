import prisma from "@/lib/prisma";
import { getJournalBySubdomain } from "@/lib/journal";
import { notFound } from "next/navigation";
import MastheadManager from "@/components/settings/MastheadManager";
import SectionsManager from "@/components/settings/SectionsManager";
import UsersManager from "@/components/settings/UsersManager";
import DoiManager from "@/components/settings/DoiManager";
import { UserWithJournalRoles } from "@/components/settings/UsersManager";
import { Info, ListTree, Users, Fingerprint } from "lucide-react";

export default async function JournalSettingsPage({ 
  params,
  searchParams 
}: { 
  params: Promise<{ subdomain: string }>,
  searchParams: Promise<{ tab?: string }>
}) {
  const { subdomain } = await params;
  const { tab = "masthead" } = await searchParams;
  const journal = await getJournalBySubdomain(subdomain);

  if (!journal) notFound();

  const sections = await prisma.section.findMany({
    where: { journalId: journal.id },
    orderBy: { title: 'asc' }
  });

  const enrolledUsers = await prisma.user.findMany({
    where: {
      roles: {
        some: { journalId: journal.id }
      }
    },
    select: {
      id: true,
      fullName: true,
      email: true,
      roles: {
        where: { journalId: journal.id },
        select: { role: true }
      }
    },
    orderBy: { fullName: 'asc' }
  });

  const tabs = [
    { id: "masthead", label: "Masthead", icon: Info },
    { id: "sections", label: "Sections", icon: ListTree },
    { id: "users", label: "Users & Roles", icon: Users },
    { id: "doi", label: "DOI Settings", icon: Fingerprint },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-[#1a2b3c] tracking-tight">Journal Settings</h1>
          <p className="text-[11px] text-[#007ab2] font-black uppercase tracking-widest mt-0.5">Core Configuration</p>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        <nav className="w-full lg:w-64 space-y-0.5">
          {tabs.map(t => (
            <a 
              key={t.id}
              href={`?tab=${t.id}`}
              className={`flex items-center gap-3 px-4 py-3 border-l-4 transition-all text-xs font-black uppercase tracking-widest ${
                tab === t.id 
                  ? "bg-white text-[#007ab2] border-l-[#007ab2] shadow-sm" 
                  : "text-slate-400 border-l-transparent hover:bg-slate-50 hover:text-slate-600"
              }`}
            >
              <t.icon className={`w-3.5 h-3.5 ${tab === t.id ? "text-[#007ab2]" : "text-slate-300"}`} />
              {t.label}
            </a>
          ))}
        </nav>

        <div className="flex-1">
          {tab === "masthead" && <MastheadManager journal={journal} />}
          {tab === "sections" && <SectionsManager journalId={journal.id} sections={sections} />}
          {tab === "users" && <UsersManager journalId={journal.id} initialUsers={enrolledUsers as unknown as UserWithJournalRoles[]} />}
          {tab === "doi" && <DoiManager journalId={journal.id} initialPrefix={journal.doiPrefix} />}
        </div>
      </div>
    </div>
  );
}
