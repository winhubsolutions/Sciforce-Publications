"use client";

import { useState } from "react";
import { Plus, ChevronRight, ChevronDown, Archive, HelpCircle } from "lucide-react";
import Link from "next/link";
import CreateIssueModal from "./CreateIssueModal";
import PublishIssueModal from "./PublishIssueModal";
import { createIssue, toggleIssuePublish } from "@/app/actions/issue-actions";

interface IssueSummary {
  id: string;
  volume: { number: number; year: number } | null;
  number: string;
  year: number;
  title: string | null;
  isPublished: boolean;
  _count: {
    articles: number;
  };
}

interface IssuesListProps {
  issues: IssueSummary[];
  journalId: string;
  subdomain: string;
}

export default function IssuesList({ issues, journalId, subdomain }: IssuesListProps) {
  const [activeTab, setActiveTab] = useState<"future" | "back">("future");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [publishModalState, setPublishModalState] = useState<{ id: string, currentState: boolean } | null>(null);
  const [publishing, setPublishing] = useState<string | null>(null);
  const [expandedIssue, setExpandedIssue] = useState<string | null>(null);

  const filteredIssues = issues.filter(issue => 
    activeTab === "future" ? !issue.isPublished : issue.isPublished
  );

  const handleCreate = async (data: { volume: number; number: number; year: number; title: string }) => {
    await createIssue(journalId, data);
  };

  const handlePublishClick = (issueId: string, currentState: boolean) => {
    setPublishModalState({ id: issueId, currentState });
  };

  const handleConfirmPublish = async (sendEmail: boolean) => {
    if (!publishModalState) return;
    
    setPublishing(publishModalState.id);
    try {
      // In a real implementation, 'sendEmail' would be passed to the server action
      await toggleIssuePublish(publishModalState.id, !publishModalState.currentState);
    } catch (e) {
      console.error(e);
    } finally {
      setPublishing(null);
      setPublishModalState(null);
    }
  };

  const toggleExpand = (id: string) => {
      setExpandedIssue(expandedIssue === id ? null : id);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
         <h1 className="text-2xl font-bold text-slate-800">Issues</h1>
      </div>

      <div className="relative">
         {/* Tabs & Help */}
         <div className="flex items-end justify-between border-b border-white">
            <div className="flex">
               <button 
                 onClick={() => setActiveTab("future")}
                 className={`px-4 py-2 text-sm font-bold rounded-t-sm transition-colors ${activeTab === 'future' ? 'bg-white text-slate-800 shadow-sm' : 'bg-transparent text-slate-500 hover:bg-white/50'}`}
               >
                  Future Issues
               </button>
               <button 
                 onClick={() => setActiveTab("back")}
                 className={`px-4 py-2 text-sm font-bold rounded-t-sm transition-colors ${activeTab === 'back' ? 'bg-white text-slate-800 shadow-sm' : 'bg-transparent text-slate-500 hover:bg-white/50'}`}
               >
                  Back Issues
               </button>
            </div>
            <button className="flex items-center gap-1 text-[#007ab2] text-sm font-bold hover:underline mb-2 bg-white px-2 py-1 rounded-sm shadow-sm">
               <HelpCircle className="w-3.5 h-3.5" /> Help
            </button>
         </div>

         {/* Content Container */}
         <div className="bg-white p-6 shadow-sm rounded-b-sm rounded-tr-sm min-h-[300px]">
            {/* Header with Float Right Button */}
            <div className="flex justify-between items-center mb-6 border-b border-slat-100 pb-4">
               <h2 className="text-lg font-bold text-slate-800 capitalize">{activeTab} Issues</h2>
               {activeTab === 'future' && (
                  <button 
                    onClick={() => setIsCreateModalOpen(true)}
                    className="text-[#007ab2] font-bold text-sm bg-white border border-slate-300 px-3 py-1 hover:bg-slate-50"
                  >
                    Create Issue
                  </button>
               )}
            </div>

            {/* Grid/Table */}
            <div className="border border-slate-200">
               <div className="grid grid-cols-12 bg-white border-b border-slate-200 p-2 text-sm font-bold text-slate-500">
                  <div className="col-span-10 pl-2">Issue</div>
                  <div className="col-span-2">Items</div>
               </div>

               {filteredIssues.length === 0 ? (
                  <div className="p-8 text-center text-slate-400 italic text-sm">
                     No issues found.
                  </div>
               ) : (
                  <div className="divide-y divide-slate-100">
                     {filteredIssues.map(issue => (
                        <div key={issue.id} className="bg-white">
                           {/* Row Header */}
                           <div 
                              className="grid grid-cols-12 p-3 hover:bg-sky-50 cursor-pointer group transition-colors"
                              onClick={() => toggleExpand(issue.id)}
                           >
                              <div className="col-span-10 flex items-center gap-2">
                                 {expandedIssue === issue.id ? (
                                    <ChevronDown className="w-4 h-4 text-[#007ab2]" />
                                 ) : (
                                    <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-[#007ab2]" />
                                 )}
                                 <span className="text-sm text-[#007ab2] font-medium underline">
                                    Vol. {issue.volume?.number || '?'} No. {issue.number} ({issue.year})
                                    {issue.title && `: ${issue.title}`}
                                 </span>
                              </div>
                              <div className="col-span-2 text-sm text-slate-600 pl-1">
                                 {issue._count.articles}
                              </div>
                           </div>

                           {/* Accordion Content */}
                           {expandedIssue === issue.id && (
                              <div className="pl-9 pb-4 pr-4">
                                 <div className="flex items-center gap-4 text-xs font-bold">
                                    <Link 
                                       href={`/dashboard/editor/issues/${issue.id}`}
                                       className="text-[#007ab2] hover:underline"
                                    >
                                       Edit
                                    </Link>
                                    <Link 
                                       href={`/issue/${issue.id}`}
                                       className="text-[#007ab2] hover:underline"
                                    >
                                       Preview
                                    </Link>
                                    <button 
                                       onClick={(e) => { e.stopPropagation(); handlePublishClick(issue.id, issue.isPublished); }}
                                       disabled={publishing === issue.id}
                                       className="text-[#007ab2] hover:underline"
                                    >
                                       {publishing === issue.id ? "Processing..." : (issue.isPublished ? "Unpublish Issue" : "Publish Issue")}
                                    </button>
                                    <button 
                                       className="text-[#be185d] hover:underline"
                                       onClick={(e) => { e.stopPropagation(); alert('Delete not implemented safely yet.'); }}
                                    >
                                       Delete
                                    </button>
                                 </div>
                              </div>
                           )}
                        </div>
                     ))}
                  </div>
               )}
            </div>
         </div>
      </div>

      <CreateIssueModal 
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSubmit={handleCreate}
      />

      <PublishIssueModal 
        isOpen={!!publishModalState}
        onClose={() => setPublishModalState(null)}
        onConfirm={handleConfirmPublish}
      />
    </div>
  );
}
