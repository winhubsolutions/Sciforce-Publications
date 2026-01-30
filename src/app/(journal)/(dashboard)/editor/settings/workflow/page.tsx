import { getJournalBySubdomain } from "@/lib/journal";
import { notFound } from "next/navigation";
import WorkflowSettingsManager from "@/components/settings/WorkflowSettingsManager";

export default async function WorkflowSettingsPage({ 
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
          <h1 className="text-xl font-bold text-[#1a2b3c] tracking-tight">Workflow Settings</h1>
          <p className="text-[11px] text-[#007ab2] font-black uppercase tracking-widest mt-0.5">Editorial Process & Automation</p>
        </div>
      </div>

      <WorkflowSettingsManager journalId={journal.id} />
    </div>
  );
}
