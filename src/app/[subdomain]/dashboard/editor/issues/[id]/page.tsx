import prisma from "@/lib/prisma";
import { getJournalBySubdomain } from "@/lib/journal";
import { notFound } from "next/navigation";
import IssueDetailManager from "@/components/issues/IssueDetailManager";

export default async function IssueDetailPage({ 
  params 
}: { 
  params: Promise<{ subdomain: string; id: string }> 
}) {
  const { subdomain, id } = await params;
  const journal = await getJournalBySubdomain(subdomain);
  if (!journal) notFound();

  const issue = await prisma.issue.findUnique({
    where: { id },
    include: {
      volume: true,
      articles: {
        where: { status: "PUBLISHED" },
        include: {
          author: true,
          section: true
        }
      },
      galleys: {
        orderBy: { createdAt: 'desc' }
      }
    }
  });

  if (!issue || issue.journalId !== journal.id) notFound();

  return (
    <IssueDetailManager issue={issue as unknown as any} subdomain={subdomain} journalId={journal.id} />
  );
}
