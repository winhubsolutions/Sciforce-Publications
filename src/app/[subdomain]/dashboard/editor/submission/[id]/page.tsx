import { getJournalBySubdomain } from "@/lib/journal";
import prisma from "@/lib/prisma";
import { notFound } from "next/navigation";
import SubmissionWorkflowTabs from "@/components/workflow/SubmissionWorkflowTabs";

export default async function SubmissionDetailPage({ 
  params 
}: { 
  params: Promise<{ subdomain: string; id: string }> 
}) {
  const { subdomain, id } = await params;
  const journal = await getJournalBySubdomain(subdomain);
  
  if (!journal) notFound();

  const submission = await prisma.submission.findUnique({
    where: { id },
    include: {
      author: true,
      reviews: {
        include: { reviewer: true }
      },
      files: true,
      auditLogs: {
        include: { user: true },
        orderBy: { createdAt: 'desc' }
      },
      decisionLogs: {
        include: { editor: true },
        orderBy: { createdAt: 'desc' }
      }
    }
  });

  if (!submission) notFound();

  return (
    <div className="space-y-6">
      <div className="space-y-2">
         <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded text-xs font-semibold bg-slate-100 text-slate-600 ring-1 ring-slate-200">
               {submission.status}
            </span>
            <span className="text-slate-400 text-sm">/ {submission.id}</span>
         </div>
         <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{submission.title}</h1>
         <p className="text-slate-500 text-sm">
            {submission.author.fullName}
         </p>
      </div>

      <SubmissionWorkflowTabs submission={submission} />
    </div>
  );
}
