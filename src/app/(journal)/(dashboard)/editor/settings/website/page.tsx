import { getJournalBySubdomain } from "@/lib/journal";
import { notFound } from "next/navigation";
import WebsiteSettingsManager from "@/components/settings/WebsiteSettingsManager";

export default async function WebsiteSettingsPage({ 
  params 
}: { 
  params: Promise<{ subdomain: string }>
}) {
  const { subdomain } = await params;
  const journal = await getJournalBySubdomain(subdomain);

  if (!journal) notFound();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-[#1a2b3c] tracking-tight">Website Settings</h1>
          <p className="text-[11px] text-[#007ab2] font-black uppercase tracking-widest mt-0.5">Appearance & Public Setup</p>
        </div>
      </div>

      <WebsiteSettingsManager journalId={journal.id} />
    </div>
  );
}
