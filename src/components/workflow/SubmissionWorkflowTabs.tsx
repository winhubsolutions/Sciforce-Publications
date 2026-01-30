"use client";

import { useState } from "react";
import { 
  MessageSquare, 
  CheckCircle, 
  UserPlus,
  Download,
  Fingerprint,
  Activity,
  User as UserIcon,
  Info
} from "lucide-react";
import { format } from "date-fns";

import ReviewerAssignmentModal from "./modals/ReviewerAssignmentModal";
import RecordDecisionModalComponent from "@/components/submissions/RecordDecisionModal";
import SchedulePublicationModal from "@/components/submissions/SchedulePublicationModal";
import { assignDOI } from "@/app/actions/doi-actions";
import AiInsightsPanel from "./AiInsightsPanel";
import PlagiarismPanel from "./PlagiarismPanel";
import EditorialHistory from "./EditorialHistory";
import CopyeditingStage from "./CopyeditingStage";

interface SubmissionData {
  id: string;
  journalId: string;
  files: { 
    id: string; 
    originalName?: string | null; 
    path: string; 
    type: string;
    fileStage: string;
    revision: number;
  }[];
  reviews: { id: string; status: string; reviewer: { fullName: string } }[];
  abstract: string;
  doi: string | null;
  author: {
    fullName: string;
    email: string;
  };
  dateSubmitted: Date | string;
}

interface WorkflowTabsProps {
  submission: SubmissionData;
}

export default function SubmissionWorkflowTabs({ submission }: WorkflowTabsProps) {
  const [activeTab, setActiveTab] = useState<"submission" | "review" | "copyediting" | "production" | "history">("submission");
  const [isDecisionModalOpen, setIsDecisionModalOpen] = useState(false);
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);

  return (
    <div className="space-y-4">
      {/* OJS Industrial Tabs Header */}
      <div className="flex bg-[#e8eced] rounded-t-sm p-0.5 w-fit border border-[#cbd5e1] border-b-0 shadow-sm">
        <TabButton active={activeTab === "submission"} onClick={() => setActiveTab("submission")} label="Submission" count={submission.files.length} />
        <TabButton active={activeTab === "review"} onClick={() => setActiveTab("review")} label="Review" count={submission.reviews.length} />
        <TabButton active={activeTab === "copyediting"} onClick={() => setActiveTab("copyediting")} label="Copyediting" />
        <TabButton active={activeTab === "production"} onClick={() => setActiveTab("production")} label="Production" />
        <TabButton active={activeTab === "history"} onClick={() => setActiveTab("history")} label="Editorial History" />
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Main Stage Content - Utilitarian Style */}
        <div className="flex-1 space-y-6">
          <div className="ojs-box">
             <div className="ojs-box-header flex items-center justify-between">
                <span>{activeTab.toUpperCase()} DETAILS</span>
                <span className="text-[9px] opacity-50 font-black">ID: {submission.id.slice(-6).toUpperCase()}</span>
             </div>
             <div className="p-6">
                {activeTab === "submission" && <SubmissionStage submission={submission} />}
                {activeTab === "review" && <ReviewStage submission={submission} />}
                {activeTab === "copyediting" && <CopyeditingStage submissionId={submission.id} files={submission.files} />}
                {activeTab === "production" && (
                   <ProductionStage 
                      submission={submission}
                      onSchedule={() => setIsScheduleModalOpen(true)}
                   />
                )}
                {activeTab === "history" && <EditorialHistory submissionId={submission.id} />}
             </div>
          </div>
        </div>

        {/* Dense Sidebar - OJS Style */}
        <div className="w-full lg:w-80 space-y-4">
          <div className="ojs-box">
             <div className="ojs-box-header">ACTIONS</div>
             <div className="p-4 space-y-2">
                <button 
                   onClick={() => setIsDecisionModalOpen(true)}
                   className="w-full ojs-btn ojs-btn-primary flex items-center justify-center gap-2"
                >
                   <CheckCircle className="w-3.5 h-3.5" /> Record Decision
                </button>
                {activeTab === "submission" && (
                   <button className="w-full ojs-btn ojs-btn-secondary flex items-center justify-center gap-2">
                      <MessageSquare className="w-3.5 h-3.5" /> Send to Review
                   </button>
                )}
             </div>
          </div>

          <div className="ojs-box">
             <div className="ojs-box-header">SUBMISSION METADATA</div>
             <div className="p-4 space-y-3">
                <MetadataRow label="ID" value={submission.id.slice(-6).toUpperCase()} mono />
                <MetadataRow label="Date" value={format(new Date(submission.dateSubmitted), "yyyy-MM-dd")} />
                <MetadataRow label="Section" value="Research Article" />
                <MetadataRow label="Primary" value={submission.author.fullName} />
             </div>
          </div>
          
          <AiInsightsPanel submissionId={submission.id} />
          <PlagiarismPanel submissionId={submission.id} />
        </div>
      </div>

      <RecordDecisionModalComponent 
        isOpen={isDecisionModalOpen}
        onClose={() => setIsDecisionModalOpen(false)}
        submissionId={submission.id}
      />

      <SchedulePublicationModal 
        isOpen={isScheduleModalOpen}
        onClose={() => setIsScheduleModalOpen(false)}
        submissionId={submission.id}
        journalId={submission.journalId}
      />
    </div>
  );
}

function MetadataRow({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex flex-col">
       <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{label}</span>
       <span className={`text-xs font-bold text-slate-700 ${mono ? 'font-mono' : ''}`}>{value}</span>
    </div>
  );
}

function TabButton({ active, onClick, label, count }: { active: boolean; onClick: () => void; label: string; count?: number }) {
  return (
    <button
      onClick={onClick}
      className={`
        px-4 py-2 text-[11px] font-bold uppercase tracking-widest border-r border-[#cbd5e1] flex items-center gap-2 transition-all 
        ${active 
            ? 'bg-white text-[#1a2b3c] border-t-2 border-t-[#007ab2]' 
            : 'text-slate-500 hover:bg-white/50'
        }
      `}
    >
      {label}
      {count !== undefined && count > 0 && (
        <span className={`px-2 py-0.5 rounded-full text-[10px] ${active ? 'bg-[#007ab2] text-white' : 'bg-slate-200 text-slate-500'}`}>
          {count}
        </span>
      )}
    </button>
  );
}

function SubmissionStage({ submission }: { submission: SubmissionData }) {
  return (
    <div className="space-y-8">
      <div>
        <h4 className="text-[10px] font-black text-[#007ab2] uppercase tracking-[0.2em] mb-3 border-b border-slate-100 pb-2 flex items-center gap-2">
            <Info className="w-3.5 h-3.5" /> Abstract
        </h4>
        <p className="text-sm text-slate-600 leading-relaxed italic border-l-2 border-slate-200 pl-4">
          {submission.abstract}
        </p>
      </div>

      <div>
        <h4 className="text-[10px] font-black text-[#007ab2] uppercase tracking-[0.2em] mb-3 border-b border-slate-100 pb-2">Submission Files</h4>
        <table className="ojs-table border border-slate-200">
           <thead>
              <tr>
                 <th>File Name</th>
                 <th>Stage</th>
                 <th>Date</th>
                 <th className="text-right">Actions</th>
              </tr>
           </thead>
           <tbody>
              {submission.files.filter(f => f.fileStage === "SUBMISSION").length === 0 ? (
                 <tr><td colSpan={4} className="p-4 text-center text-slate-400 italic">No submission files.</td></tr>
              ) : (
                submission.files.filter(f => f.fileStage === "SUBMISSION").map((file) => (
                 <tr key={file.id} className="hover:bg-slate-50">
                    <td className="font-bold text-indigo-700 text-xs">
                        {file.originalName || file.path.split('/').pop()}
                    </td>
                    <td><span className="text-[10px] font-black uppercase tracking-tight text-slate-400">{file.type}</span></td>
                    <td className="text-[10px] font-bold text-slate-500 whitespace-nowrap">rev. {file.revision}</td>
                    <td className="text-right">
                       <button className="text-slate-400 hover:text-[#007ab2]"><Download className="w-3.5 h-3.5" /></button>
                    </td>
                 </tr>
                ))
              )}
           </tbody>
        </table>
      </div>

      <div>
        <h4 className="text-[10px] font-black text-[#007ab2] uppercase tracking-[0.2em] mb-3 border-b border-slate-100 pb-2 flex items-center gap-2">
            <UserIcon className="w-3.5 h-3.5" /> Contributors
        </h4>
        <div className="flex items-center gap-3 bg-[#f8fafc] p-3 border border-slate-200">
            <div className="w-10 h-10 border-2 border-slate-200 bg-white flex items-center justify-center text-[#1a2b3c] font-black text-sm">
                 {submission.author.fullName.charAt(0)}
            </div>
            <div>
                 <div className="text-[11px] font-black text-slate-900 uppercase tracking-widest">{submission.author.fullName}</div>
                 <div className="text-[10px] font-bold text-[#007ab2]">{submission.author.email}</div>
            </div>
        </div>
      </div>
    </div>
  );
}

function ReviewStage({ submission }: { submission: SubmissionData }) {
    const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);

    return (
        <div className="space-y-6">
            <div className="bg-[#fff9eb] p-4 border border-[#feeeb7] text-[#856404] flex items-center gap-3">
                <Activity className="w-5 h-5 opacity-50" />
                <div>
                   <h4 className="text-[10px] font-black uppercase tracking-widest">Round 1 Review</h4>
                   <p className="text-xs font-bold">Waiting for reviewer response. All assignments are currently DOUBLE BLIND.</p>
                </div>
            </div>

            <div className="space-y-3">
                <div className="flex items-center justify-between">
                   <h4 className="text-[10px] font-black text-[#007ab2] uppercase tracking-[0.2em]">Review Assignments</h4>
                   <button 
                        onClick={() => setIsAssignModalOpen(true)}
                        className="text-[10px] font-black text-[#007ab2] uppercase hover:underline flex items-center gap-1"
                    >
                        <UserPlus className="w-3 h-3" /> Add Reviewer
                    </button>
                </div>
                
                <table className="ojs-table border border-[#cbd5e1]">
                   <thead>
                      <tr>
                         <th>Reviewer</th>
                         <th>Method</th>
                         <th>Status</th>
                         <th className="text-right">Decision</th>
                      </tr>
                   </thead>
                   <tbody>
                      {submission.reviews.length === 0 ? (
                         <tr><td colSpan={4} className="p-8 text-center text-slate-400 italic">No reviewers assigned.</td></tr>
                      ) : (
                         submission.reviews.map((review) => (
                            <tr key={review.id} className="hover:bg-slate-50">
                               <td className="font-bold text-slate-800 text-xs">{review.reviewer.fullName}</td>
                               <td><span className="text-[10px] font-black uppercase text-slate-400">Double Blind</span></td>
                               <td>
                                  <span className="px-2 py-0.5 rounded-sm bg-slate-100 text-[9px] font-black uppercase text-slate-500 border border-slate-200">
                                     {review.status}
                                  </span>
                               </td>
                               <td className="text-right">
                                  {review.status === "COMPLETED" ? (
                                      <span className="text-[#007ab2] text-[10px] font-black uppercase tracking-tighter">Read Review</span>
                                  ) : (
                                      <span className="text-slate-300 text-[10px] font-black uppercase">Pending</span>
                                  )}
                               </td>
                            </tr>
                         ))
                      )}
                   </tbody>
                </table>
            </div>

            <ReviewerAssignmentModal 
                isOpen={isAssignModalOpen} 
                onClose={() => setIsAssignModalOpen(false)}
                submissionId={submission.id}
                journalId={submission.journalId}
            />
        </div>
    )
}

function ProductionStage({ submission, onSchedule }: { submission: SubmissionData, onSchedule: () => void }) {
    const [doi, setDoi] = useState<string | null>(submission.doi);
    const [loading, setLoading] = useState(false);

    const handleMint = async () => {
        setLoading(true);
        try {
            const result = await mintDoi(submission.id);
            setDoi(result);
        } catch {
            alert("Failed to mint DOI. Ensure prefix is set.");
        } finally {
            setLoading(false);
        }
    };
    return (
        <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               <div className="bg-[#f8fafc] p-4 border border-slate-200">
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-[#1a2b3c] mb-2 flex items-center gap-2">
                     <Fingerprint className="w-3.5 h-3.5" /> Static Identifiers
                  </h4>
                  {doi ? (
                      <div className="flex items-center gap-2">
                          <span className="text-xs font-mono font-bold text-[#007ab2]">{doi}</span>
                          <span className="text-[8px] bg-emerald-100 text-emerald-800 px-1 font-black uppercase">Registered</span>
                      </div>
                  ) : (
                      <button 
                         onClick={handleMint}
                         disabled={loading}
                         className="ojs-btn ojs-btn-secondary w-full"
                      >
                         {loading ? "Generating..." : "Register DOI"}
                      </button>
                  )}
               </div>

               <div className="bg-[#f8fafc] p-4 border border-slate-200">
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-[#1a2b3c] mb-2">Scheduling</h4>
                  <button 
                      onClick={onSchedule}
                      className="ojs-btn ojs-btn-primary w-full"
                  >
                      Schedule for Publication
                  </button>
               </div>
            </div>

            <div className="space-y-3">
                <div className="flex items-center justify-between">
                   <h4 className="text-[10px] font-black text-[#007ab2] uppercase tracking-[0.2em]">Publication Galleys</h4>
                   <button className="text-[10px] font-black text-[#007ab2] uppercase hover:underline">+ Upload Galley</button>
                </div>
                <table className="ojs-table border border-[#cbd5e1]">
                   <thead>
                      <tr>
                         <th>Label</th>
                         <th>Format</th>
                         <th className="text-right">Revision</th>
                      </tr>
                   </thead>
                   <tbody>
                      {submission.files.filter(f => f.fileStage === "GALLEY").length === 0 ? (
                         <tr><td colSpan={3} className="p-8 text-center text-slate-400 italic">No galleys created yet.</td></tr>
                      ) : (
                        submission.files.filter(f => f.fileStage === "GALLEY").map((file) => (
                         <tr key={file.id}>
                            <td className="font-bold text-slate-800 text-xs text-indigo-700 underline cursor-pointer truncate max-w-[200px]">{file.originalName || file.path.split('/').pop()}</td>
                            <td><span className="text-[10px] font-black uppercase tracking-tight text-slate-400">{file.type}</span></td>
                            <td className="text-right text-[10px] font-bold text-slate-500">v{file.revision}</td>
                         </tr>
                        ))
                      )}
                   </tbody>
                </table>
            </div>
        </div>
    )
}
