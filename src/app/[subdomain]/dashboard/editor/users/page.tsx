import prisma from "@/lib/prisma";
import { getJournalBySubdomain } from "@/lib/journal";
import { notFound } from "next/navigation";
import UsersPageClient from "./UsersPageClient";
import { UserWithJournalRoles } from "@/components/settings/UsersManager";

export const dynamic = "force-dynamic";

export default async function UsersPage({ 
  params 
}: { 
  params: Promise<{ subdomain: string }>
}) {
  const { subdomain } = await params;
  const journal = await getJournalBySubdomain(subdomain);

  if (!journal) notFound();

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

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-[#1a2b3c] tracking-tight">Users & Roles</h1>
          <p className="text-[11px] text-[#007ab2] font-black uppercase tracking-widest mt-0.5">Enrollment & Access Control</p>
        </div>
      </div>
      
      <UsersPageClient 
        journalId={journal.id} 
        initialUsers={enrolledUsers as unknown as UserWithJournalRoles[]} 
        initialSettings={journal.settings as Record<string, any>}
      />
    </div>
  );
}
