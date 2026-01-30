import { notFound } from "next/navigation";
import { getJournalBySubdomain } from "@/lib/journal";
import SearchClient from "./SearchClient";

export default async function SearchPage({ params }: { params: Promise<{ subdomain: string }> }) {
  const { subdomain } = await params;
  const journal = await getJournalBySubdomain(subdomain);

  if (!journal) {
    notFound();
  }

  return <SearchClient journalId={journal.id} subdomain={subdomain} />;
}
