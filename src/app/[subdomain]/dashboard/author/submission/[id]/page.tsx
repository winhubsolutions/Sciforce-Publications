import { getJournalBySubdomain } from "@/lib/journal";
import prisma from "@/lib/prisma";
import { notFound } from "next/navigation";
import { format } from "date-fns";
import { Info, FileText, User as UserIcon, CheckCircle, Clock } from "lucide-react";
import Link from "next/link";

export default async function AuthorSubmissionPage({ 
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
      section: true,
      files: true,
      auditLogs: {
        take: 10,
        orderBy: { createdAt: 'desc' },
        include: { user: true }
      }
    }
  });

  if (!submission) notFound();

  // Simplified stage/status mapping for authors
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const statusConfig: Record<string, { label: string, color: string, icon: any }> = {
    "SUBMITTED": { label: "Awaiting Assignment", color: "bg-blue-50 text-blue-700 border-blue-200", icon: Clock },
    "IN_REVIEW": { label: "In Review", color: "bg-yellow-50 text-yellow-700 border-yellow-200", icon: Activity },
    "REVISIONS_REQUESTED": { label: "Revisions Required", color: "bg-red-50 text-red-700 border-red-200", icon: AlertCircle },
    "ACCEPTED": { label: "Accepted", color: "bg-emerald-50 text-emerald-700 border-emerald-200", icon: CheckCircle },
    "PUBLISHED": { label: "Published", color: "bg-slate-900 text-white border-slate-900", icon: Globe },
    "DECLINED": { label: "Declined", color: "bg-red-50 text-red-700 border-red-200", icon: XCircle }
  };

  const status = statusConfig[submission.status] || { label: submission.status, color: "bg-slate-100 text-slate-600 border-slate-200", icon: Info };

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12">
      {/* Header Area */}
      <div className="space-y-4">
          <div className="flex items-center gap-3">
             <span className={`px-2 py-1 rounded-sm text-[10px] font-black uppercase tracking-widest border ${status.color}`}>
                {status.label}
             </span>
             <span className="text-slate-400 text-xs font-mono">#{submission.id.slice(-8).toUpperCase()}</span>
          </div>
          <h1 className="text-3xl font-serif font-bold text-slate-900 leading-tight">
            {submission.title}
          </h1>
          <p className="text-slate-500 flex items-center gap-2 text-sm">
            <UserIcon className="w-4 h-4" /> {submission.author.fullName}
          </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Abstract Section */}
          <section className="ojs-box">
             <div className="ojs-box-header flex items-center gap-2">
                <FileText className="w-4 h-4" /> Abstract
             </div>
             <div className="p-6">
                <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-wrap italic">
                  {submission.abstract || "No abstract provided."}
                </p>
             </div>
          </section>

          {/* Submission Files */}
          <section className="ojs-box">
             <div className="ojs-box-header flex items-center justify-between">
                <span>Submission Files</span>
                <span className="text-[10px] opacity-50 font-black">ALL REVISIONS</span>
             </div>
             <div className="p-0">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 border-b border-slate-200 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                     <tr>
                        <th className="px-6 py-3">File</th>
                        <th className="px-6 py-3 text-center">Stage</th>
                        <th className="px-6 py-3 text-right">Date</th>
                     </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                     {submission.files.length === 0 ? (
                        <tr><td colSpan={3} className="px-6 py-10 text-center text-slate-400 italic">No files associated with this submission.</td></tr>
                     ) : (
                        submission.files.map(file => (
                          <tr key={file.id} className="hover:bg-slate-50 transition-colors">
                            <td className="px-6 py-4">
                               <div className="flex flex-col">
                                  <span className="font-bold text-indigo-700 cursor-pointer hover:underline">{file.originalName || "Untitled File"}</span>
                                  <span className="text-[10px] text-slate-400 font-mono tracking-tighter">{file.id.slice(-12)}</span>
                               </div>
                            </td>
                            <td className="px-6 py-4 text-center">
                               <span className="text-[10px] font-black bg-slate-100 px-1.5 py-0.5 rounded-sm text-slate-500 uppercase">{file.fileStage}</span>
                            </td>
                            <td className="px-6 py-4 text-right text-xs text-slate-500">
                               rev. {file.revision}
                            </td>
                          </tr>
                        ))
                     )}
                  </tbody>
                </table>
             </div>
          </section>

          {/* Editorial History - Authors only see relevant public logs */}
          <section className="ojs-box">
             <div className="ojs-box-header">Recent Activity</div>
             <div className="p-6">
                <div className="space-y-6">
                   {submission.auditLogs.map((log, idx) => (
                      <div key={log.id} className="relative pl-8 pb-6 last:pb-0">
                         {idx !== submission.auditLogs.length - 1 && (
                            <div className="absolute left-3 top-6 bottom-0 w-px bg-slate-200" />
                         )}
                         <div className="absolute left-0 top-1 w-6 h-6 rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center">
                            <Clock className="w-3 h-3 text-slate-400" />
                         </div>
                         <div className="space-y-1">
                            <div className="flex items-center justify-between text-[11px] font-black text-slate-400 uppercase tracking-widest">
                               <span>{log.action.replace(/_/g, ' ')}</span>
                               <span>{format(new Date(log.createdAt), "MMM d, h:mm a")}</span>
                            </div>
                            <p className="text-xs text-slate-600 font-medium">{log.details}</p>
                         </div>
                      </div>
                   ))}
                </div>
             </div>
          </section>
        </div>

        {/* Sidebar Info */}
        <div className="space-y-6">
           <div className="ojs-box">
              <div className="ojs-box-header">Metadata</div>
              <div className="p-4 space-y-4">
                 <SidebarItem label="Submission Date" value={format(new Date(submission.dateSubmitted), "MMMM d, yyyy")} />
                 <SidebarItem label="Section" value={submission.section?.title || "Research Article"} />
                 <SidebarItem label="Language" value="English (en)" />
                 {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                 <SidebarItem label="Keywords" value={(submission as any).keywords?.join(", ") || "None"} />
              </div>
           </div>

           <div className="bg-indigo-50 border border-indigo-100 p-6 rounded-sm">
              <h3 className="text-xs font-black text-indigo-900 uppercase tracking-[0.2em] mb-3">Help & Support</h3>
              <p className="text-xs text-indigo-700 leading-relaxed mb-4">
                If you need to make changes to your metadata or upload revised files, please contact the editor through the discussion panel or via email.
              </p>
              <Link 
                href={`/dashboard/author`}
                className="text-[10px] font-black text-white bg-indigo-600 px-4 py-2 rounded-sm uppercase tracking-widest hover:bg-indigo-700 inline-block"
              >
                Back to Dashboard
              </Link>
           </div>
        </div>
      </div>
    </div>
  );
}

function SidebarItem({ label, value }: { label: string, value: string }) {
  return (
    <div className="space-y-1">
       <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.1em]">{label}</span>
       <p className="text-xs font-bold text-slate-800">{value}</p>
    </div>
  );
}

// Icons for status config
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const Activity = (props: any) => <Clock {...props} />;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const AlertCircle = (props: any) => <Info {...props} />;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const Globe = (props: any) => <Info {...props} />;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const XCircle = (props: any) => <Info {...props} />;
