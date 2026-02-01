import { getCurrentUser } from "@/lib/auth";
import { getJournalBySubdomain } from "@/lib/journal";
import { hasJournalRole } from "@/lib/permissions";
import { Role } from "@prisma/client";
import { notFound, redirect } from "next/navigation";

export default async function EditorLayout({ 
  children, 
  params 
}: { 
  children: React.ReactNode, 
  params: Promise<{ subdomain: string }> 
}) {
  const { subdomain } = await params;
  const journal = await getJournalBySubdomain(subdomain);
  
  // If journal is missing here, something is wrong with routing, but let's redirect to standard dashboard (which handles notFound/login)
  if (!journal) {
      redirect("/dashboard");
  }

  const user = await getCurrentUser();
  if (!user) redirect("/login");

  // Allow Site Admins, Journal Admins, and Editors
  const canAccess = hasJournalRole(user, journal.id, [Role.EDITOR, Role.ADMIN]);

  if (!canAccess) {
    redirect("/dashboard/author");
  }

  return <>{children}</>;
}
