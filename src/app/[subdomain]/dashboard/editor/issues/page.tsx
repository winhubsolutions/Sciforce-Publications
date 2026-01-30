import { getJournalBySubdomain } from "@/lib/journal";
import prisma from "@/lib/prisma";
import { notFound } from "next/navigation";
import IssuesList from "@/components/issues/IssuesList";

export default async function IssuesManagerPage({ 
  params 
}: { 
  params: Promise<{ subdomain: string }> 
}) {
  const { subdomain } = await params;
  const journal = await getJournalBySubdomain(subdomain);
  if (!journal) notFound();

  const issues = await prisma.issue.findMany({
    where: { journalId: journal.id },
    include: {
      volume: true,
      _count: {
        select: { articles: true }
      }
    },
    orderBy: [{ year: 'desc' }, { number: 'desc' }]
  });

  return (
    <IssuesList issues={issues} journalId={journal.id} subdomain={subdomain} />
  );
}
