"use client";

import { useState } from "react";
import ActivityLogModal from "./modals/ActivityLogModal";
import LibraryModal from "./modals/LibraryModal";
import { Eye, History, Bookmark } from "lucide-react";

interface WorkflowHeaderProps {
  submission: {
    id: string;
    title: string;
    author: {
      fullName: string;
    },
    status: string;
    journalId: string;
  };
}

export default function WorkflowHeader({ submission }: WorkflowHeaderProps) {
  const [isActivityModalOpen, setIsActivityModalOpen] = useState(false);
  const [isLibraryModalOpen, setIsLibraryModalOpen] = useState(false);

  return (
    <>
      <div className="bg-slate-50 pt-8 px-10">
        <div className="flex flex-col gap-6">
        

          <div className="flex flex-col md:flex-row justify-between items-end gap-4 pb-8 border-b border-slate-200">
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-3 mb-1">
                  <span className="pkpBadge pkpBadge--primary !px-2.5 !py-0.5 !text-[9px] !font-black !tracking-widest">
                    {submission.status || "In Review"}
                  </span>
                  <span className="text-slate-400 text-[10px] font-mono font-bold uppercase tracking-tighter bg-slate-100/80 px-2 py-0.5 rounded border border-slate-200">#{submission.id.slice(0, 8)}</span>
                </div>
                <h1 className="text-[26px] font-bold text-slate-800 leading-tight max-w-5xl tracking-tight">
                  <span className="text-slate-500 font-medium">{submission.author.fullName} et al.</span> 
                  <span className="text-slate-300 font-light mx-3">|</span> 
                  <span className="italic font-semibold text-slate-700">{submission.title}</span>
                </h1>
              </div>
              
              <div className="flex gap-2 pb-1">
                <button 
                  onClick={() => window.open(`/article/view/${submission.id}`, "_blank")}
                  className="ojs-nav-btn flex items-center gap-2 h-9 shadow-none hover:shadow-sm"
                >
                  <Eye className="w-3.5 h-3.5" /> Preview
                </button>
                <button 
                  onClick={() => setIsActivityModalOpen(true)}
                  className="ojs-nav-btn flex items-center gap-2 h-9 shadow-none hover:shadow-sm"
                >
                  <History className="w-3.5 h-3.5" /> Activity Log
                </button>
                <button 
                  onClick={() => setIsLibraryModalOpen(true)}
                  className="ojs-nav-btn flex items-center gap-2 h-9 text-slate-600 bg-white shadow-none hover:shadow-sm"
                >
                  <Bookmark className="w-3.5 h-3.5" /> Library
                </button>
              </div>
          </div>
        </div>
      </div>

      <ActivityLogModal 
        isOpen={isActivityModalOpen} 
        onClose={() => setIsActivityModalOpen(false)} 
        submissionId={submission.id} 
      />

      <LibraryModal 
        isOpen={isLibraryModalOpen} 
        onClose={() => setIsLibraryModalOpen(false)} 
        journalId={submission.journalId}
      />
    </>
  );
}
