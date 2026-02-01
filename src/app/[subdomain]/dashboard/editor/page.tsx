import prisma from "@/lib/prisma";
import { getJournalBySubdomain } from "@/lib/journal";
import { notFound } from "next/navigation";
import EditorSubmissionsTable from "@/components/submissions/EditorSubmissionsTable";

// Force dynamic rendering to ensure fresh data
export const dynamic = "force-dynamic";

export default async function EditorDashboard({ params }: { params: Promise<{ subdomain: string }> }) {
  const { subdomain } = await params;
  const journal = await getJournalBySubdomain(subdomain);
  if (!journal) notFound();

  // Fetch ALL submissions for this journal
  const submissions = await prisma.submission.findMany({
    where: { 
      journalId: journal.id,
    },
    include: {
      author: true,
      section: true,
    },
    orderBy: {
      dateSubmitted: 'desc'
    }
  });

  // Transform data for the component
  const tableData = submissions.map(sub => ({
    id: sub.id,
    title: sub.title,
    author: { fullName: sub.author.fullName },
    stage: sub.stage as string,
    status: sub.status as string,
    dateSubmitted: sub.dateSubmitted,
    subdomain: journal.subdomain,
    section: sub.section?.title || "Articles"
  }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-800 tracking-tight text-[#1a2b3c]">Submissions</h1>
          <p className="text-[11px] text-[#007ab2] font-black uppercase tracking-widest mt-0.5">Editorial Workflow Management</p>
        </div>
      </div>
      
      <div className="bg-white border border-[#cbd5e1] rounded-sm p-1 shadow-sm">
         <div className="bg-[#f8fafc] border-b border-[#cbd5e1] px-4 py-2 mb-4">
            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Active Submissions for {journal.name}</span>
         </div>
         <EditorSubmissionsTable submissions={tableData} />
      </div>
    </div>
  );
}
