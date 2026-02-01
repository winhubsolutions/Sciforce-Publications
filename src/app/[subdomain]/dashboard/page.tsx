import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getJournalBySubdomain } from "@/lib/journal";

export default async function DashboardRoot({ 
  params 
}: { 
  params: Promise<{ subdomain: string }> 
}) {
  const { subdomain } = await params;
  const user = await getCurrentUser();
  const journal = await getJournalBySubdomain(subdomain);

  if (!user || !journal) {
    redirect("/login");
  }

  // Check if user has an editor/admin role for THIS journal OR is a specialized Site Admin
  const hasEditorPrivileges = user.isSiteAdmin || user.roles.some(r => 
    r.journalId === journal.id && (r.role === "EDITOR" || r.role === "ADMIN")
  );

  if (hasEditorPrivileges) {
    redirect("/dashboard/editor");
  } else {
    // Default to author dashboard
    redirect("/dashboard/author");
  }
}
