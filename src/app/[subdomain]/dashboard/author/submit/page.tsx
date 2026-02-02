import { getJournalBySubdomain } from "@/lib/journal";
import { notFound } from "next/navigation";
import SubmissionWizard from "@/components/submission-wizard/SubmissionWizard";

export default async function SubmitArticlePage({ 
  params 
}: { 
  params: Promise<{ subdomain: string }> 
}) {
  const { subdomain } = await params;
  const journal = await getJournalBySubdomain(subdomain);
  if (!journal) notFound();

  const settings = {
    authorGuidelines: (journal as any).authorGuidelines, // eslint-disable-line @typescript-eslint/no-explicit-any
    submissionChecklist: (journal as any).submissionChecklist // eslint-disable-line @typescript-eslint/no-explicit-any
  };

  return (
    <div className="space-y-6">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Submit an Article</h1>
        <p className="text-slate-500">Please follow the steps below to submit your manuscript for peer review.</p>
      </div>
      
      <SubmissionWizard journalId={journal.id} settings={settings} />
    </div>
  );
}
