import { getJournalBySubdomain } from "@/lib/journal";
import { notFound } from "next/navigation";
import DistributionSettingsManager from "@/components/settings/DistributionSettingsManager";

export default async function DistributionSettingsPage({ 
  params 
}: { 
  params: Promise<{ subdomain: string }>
}) {
  const { subdomain } = await params;
  const journal = await getJournalBySubdomain(subdomain);

  if (!journal) notFound();

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-[#1a2b3c] tracking-tight">Distribution Settings</h1>
          <p className="text-[12px] text-[#007ab2] font-black uppercase tracking-[0.2em] mt-1.5 mb-2">Licensing, Indexing & Access</p>
        </div>
      </div>

      <DistributionSettingsManager 
        journalId={journal.id} 
        initialSettings={journal.settings || {}} 
      />
    </div>
  );
}
