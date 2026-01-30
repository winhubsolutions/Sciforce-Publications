"use client";

import { useState } from "react";
import { CheckCircle, AlertTriangle, FileX, RefreshCw } from "lucide-react";
import { recordDecision, DecisionType } from "@/app/actions/decision-actions";

interface RecordDecisionModalProps {
  submissionId: string;
  isOpen: boolean;
  onClose: () => void;
}

export default function RecordDecisionModal({ submissionId, isOpen, onClose }: RecordDecisionModalProps) {
  const [decision, setDecision] = useState<DecisionType | "">("");
  const [comments, setComments] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async () => {
    if (!decision) return;
    setSubmitting(true);
    try {
      await recordDecision(submissionId, decision as DecisionType, comments);
      onClose();
    } catch (error) {
      console.error(error);
      alert("Failed to record decision.");
    } finally {
      setSubmitting(false);
    }
  };

  const decisions = [
    { value: "ACCEPT_SUBMISSION", label: "Accept Submission", icon: CheckCircle },
    { value: "REVISIONS_REQUIRED", label: "Request Revisions", icon: AlertTriangle },
    { value: "RESUBMIT_FOR_REVIEW", label: "Resubmit for Review", icon: RefreshCw },
    { value: "DECLINE_SUBMISSION", label: "Decline Submission", icon: FileX },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-[1px]">
      <div className="bg-white border border-slate-300 shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="bg-[#f1f5f9] border-b border-slate-300 px-6 py-4 flex items-center justify-between">
           <h3 className="text-xs font-black uppercase tracking-widest text-slate-700">Record Editorial Decision</h3>
           <button onClick={onClose} className="text-slate-400 hover:text-slate-600 font-bold">×</button>
        </div>

        <div className="p-8 space-y-6 overflow-y-auto">
          <div className="space-y-2">
             <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-2">Select Decision</span>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {decisions.map((opt) => {
                   const isSelected = decision === opt.value;
                   return (
                     <button
                       key={opt.value}
                       onClick={() => setDecision(opt.value as DecisionType)}
                       className={`flex items-center gap-3 px-4 py-3 border transition-all text-left ${
                           isSelected 
                             ? 'bg-slate-50 border-[#007ab2] border-2 ring-0' 
                             : 'bg-white border-slate-200 hover:border-slate-300'
                       }`}
                     >
                       <opt.icon className={`w-4 h-4 ${isSelected ? "text-[#007ab2]" : "text-slate-400"}`} />
                       <span className={`text-xs font-bold ${isSelected ? "text-slate-900" : "text-slate-600"}`}>{opt.label}</span>
                     </button>
                   )
                })}
             </div>
          </div>

          <div className="space-y-2">
             <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Email Content to Author</label>
             <textarea 
                rows={8}
                value={comments}
                onChange={e => setComments(e.target.value)}
                className="ojs-input"
                placeholder="Enter editorial justification and required revisions..."
             />
             <p className="text-[10px] text-slate-400 italic">This message will be sent to all primary authors upon confirmation.</p>
          </div>
        </div>

        <div className="bg-slate-50 px-6 py-4 border-t border-slate-200 flex justify-end gap-3">
          <button onClick={onClose} className="ojs-btn ojs-btn-secondary">Cancel</button>
          <button 
            onClick={handleSubmit}
            disabled={!decision || submitting}
            className="ojs-btn ojs-btn-primary"
          >
            {submitting ? "Processing..." : "Record Decision"}
          </button>
        </div>
      </div>
    </div>
  );
}
