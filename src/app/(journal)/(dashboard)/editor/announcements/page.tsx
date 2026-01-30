import { getJournalBySubdomain } from "@/lib/journal";
import { notFound } from "next/navigation";
import AnnouncementManager from "@/components/settings/AnnouncementManager";

export default async function AnnouncementsPage({ 
  params 
}: { 
  params: Promise<{ subdomain: string }> 
}) {
  const { subdomain } = await params;
  const journal = await getJournalBySubdomain(subdomain);
  if (!journal) notFound();

  return (
    <div className="space-y-8">
      <AnnouncementManager journalId={journal.id} />
    </div>
  );
}
