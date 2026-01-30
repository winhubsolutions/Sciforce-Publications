import prisma from "@/lib/prisma";
import { getJournalBySubdomain } from "@/lib/journal";
import { notFound } from "next/navigation";
import UsersManager, { UserWithJournalRoles } from "@/components/settings/UsersManager";

export default async function UsersSettingsPage({ 
  params 
}: { 
  params: Promise<{ subdomain: string }>
}) {
  const { subdomain } = await params;
  const journal = await getJournalBySubdomain(subdomain);

  if (!journal) notFound();

  // Fetch enrolled users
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

      <UsersManager journalId={journal.id} initialUsers={enrolledUsers as unknown as UserWithJournalRoles[]} />
    </div>
  );
}
