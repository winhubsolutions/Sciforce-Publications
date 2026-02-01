import { getCurrentUser } from "@/lib/auth";
import { getJournalBySubdomain } from "@/lib/journal";
import { hasJournalRole } from "@/lib/permissions";
import { Role } from "@prisma/client";
import { notFound, redirect } from "next/navigation";

export default async function ReviewerLayout({ 
  children, 
  params 
}: { 
  children: React.ReactNode, 
  params: Promise<{ subdomain: string }> 
}) {
  const { subdomain } = await params;
  const journal = await getJournalBySubdomain(subdomain);
  
  if (!journal) notFound();

  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const canAccess = hasJournalRole(user, journal.id, [Role.REVIEWER, Role.EDITOR, Role.ADMIN]);

  if (!canAccess) {
    redirect("/dashboard/author");
  }

  return <>{children}</>;
}
