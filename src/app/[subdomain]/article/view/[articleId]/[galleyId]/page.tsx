import Prisma from "@/lib/prisma";
import { getJournalBySubdomain } from "@/lib/journal";
import { notFound } from "next/navigation";
import Link from "next/link";
import PDFViewer from "@/components/ui/PDFViewer";
import { Download, ArrowLeft } from "lucide-react";
import StatTracker from "@/components/stats/StatTracker";

export default async function GalleyViewPage({ 
  params 
}: { 
  params: Promise<{ subdomain: string; articleId: string; galleyId: string }> 
}) {
  const { subdomain, articleId, galleyId } = await params;
  const journal = await getJournalBySubdomain(subdomain);
  if (!journal) notFound();

  const article = await Prisma.submission.findUnique({
    where: { id: articleId },
    include: {
      issue: { include: { volume: true } },
      files: true,
      author: true
    }
  });

  if (!article || article.journalId !== journal.id) notFound();

  const galley = article.files.find(f => f.id === galleyId);
  if (!galley) notFound();

  // Construct file URL - assuming local API for now
  // Ideally this would be a secure signed URL in production
  const fileUrl = `/api/files/${galley.id}`;

  return (
    <div className="min-h-screen bg-[#525659] font-sans">
      <StatTracker 
        journalId={journal.id} 
        submissionId={article.id} 
        fileId={galley.id} 
        type="FILE_DOWNLOAD" 
      />
      {/* Header - Simplified for Reader Mode */}
      <header className="bg-white border-b border-[#ddd] shadow-sm sticky top-0 z-20">
         <div className="max-w-[1400px] mx-auto px-4 h-16 flex items-center justify-between">
            <div className="flex items-center gap-4 overflow-hidden">
                <Link 
                  href={`/article/view/${article.id}`}
                  className="shrink-0 text-[#007ab2] hover:bg-slate-50 p-2 rounded-full transition-colors"
                  title="Return to Article Details"
                >
                    <ArrowLeft className="w-5 h-5" />
                </Link>
                
                <div className="border-l border-[#eee] pl-4 flex flex-col justify-center">
                    <h1 className="text-sm font-bold text-[#333] truncate max-w-[300px] md:max-w-[600px]">
                        {article.title}
                    </h1>
                    <div className="text-xs text-[#666]">
                        {article.author.fullName} 
                         {article.issue && ` • Vol ${article.issue?.volume?.number || 0} No ${article.issue?.number} (${article.issue?.year})`}
                    </div>
                </div>
            </div>

            <div className="flex items-center gap-3">
                 <a 
                    href={fileUrl} 
                    download 
                    className="hidden md:flex items-center gap-2 bg-[#007ab2] text-white text-xs font-bold px-4 py-2 rounded-sm hover:bg-[#006a9b] transition-colors uppercase tracking-wider"
                 >
                    <Download className="w-3.5 h-3.5" /> Download PDF
                 </a>
                 <div className="text-xs font-black text-[#999] bg-[#f5f5f5] px-2 py-1 rounded">
                    PDF VIEW
                 </div>
            </div>
         </div>
      </header>

      <main className="w-full">
         <PDFViewer url={fileUrl} />
      </main>
    </div>
  );
}
