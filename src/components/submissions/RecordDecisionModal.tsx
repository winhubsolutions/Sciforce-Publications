"use client";

import { useState, useEffect } from "react";
import { recordDecision, DecisionType } from "@/app/actions/decision-actions";
import { SubmissionStage } from "@prisma/client";
import { getAndPopulateTemplate } from "@/app/actions/email-actions";

interface RecordDecisionModalProps {
  submissionId: string;
  isOpen: boolean;
  onClose: () => void;
  stage: SubmissionStage;
  round?: number;
  // For email templates
  submissionTitle?: string;
  authorName?: string;
  journalId?: string;
  journalName?: string;
}

export default function RecordDecisionModal({ 
  submissionId, 
  isOpen, 
  onClose, 
  stage, 
  round = 1,
  submissionTitle,
  authorName,
  journalId,
  journalName
}: RecordDecisionModalProps) {
  const [decision, setDecision] = useState<DecisionType | "">("");
  const [comments, setComments] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [loadingTemplate, setLoadingTemplate] = useState(false);

  useEffect(() => {
    if (!decision || !journalId) return;

    const templateKeys: Record<string, string> = {
        "ACCEPT_SUBMISSION": "DECISION_ACCEPT",
        "REVISIONS_REQUIRED": "DECISION_REVISIONS",
        "RESUBMIT_FOR_REVIEW": "DECISION_RESUBMIT",
        "DECLINE_SUBMISSION": "DECISION_DECLINE",
        "SEND_TO_REVIEW": "SUBMISSION_ACK" 
    };

    const key = templateKeys[decision];
    if (!key) return;

    async function loadTemplate() {
        setLoadingTemplate(true);
        try {
            const data = await getAndPopulateTemplate(journalId!, key, {
                submissionTitle: submissionTitle || "Manuscript",
                authorName: authorName || "Author",
                journalName: journalName || "the journal",
                editorName: "the Editor" 
            });
            if (data) {
                setComments(data.body);
            }
        } catch (err) {
            console.error("Failed to load template:", err);
        } finally {
            setLoadingTemplate(false);
        }
    }

    loadTemplate();
  }, [decision, journalId, submissionTitle, authorName, journalName]);

  if (!isOpen) return null;

  const handleSubmit = async () => {
    if (!decision) return;
    setSubmitting(true);
    try {
      await recordDecision(submissionId, decision as DecisionType, comments, stage, round);
      onClose();
    } catch (error) {
      console.error(error);
      alert("Failed to record decision.");
    } finally {
      setSubmitting(false);
    }
  };

  const decisions = stage === "SUBMISSION" ? [
    { value: "SEND_TO_REVIEW", label: "Send to Review" },
    { value: "DECLINE_SUBMISSION", label: "Decline Submission" }
  ] : [
    { value: "ACCEPT_SUBMISSION", label: "Accept Submission" },
    { value: "REVISIONS_REQUIRED", label: "Revisions Required" },
    { value: "RESUBMIT_FOR_REVIEW", label: "Resubmit for Review" },
    { value: "DECLINE_SUBMISSION", label: "Decline Submission" },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-[1px]">
      <div className="bg-white border border-[#ddd] shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="bg-[#f1f1f1] border-b border-[#ddd] px-6 py-3 flex items-center justify-between">
           <h3 className="text-[12px] font-black uppercase tracking-wider text-[#333]">Record Editorial Decision</h3>
           <button onClick={onClose} className="text-[#999] hover:text-[#333] text-xl font-bold leading-none">&times;</button>
        </div>

        {/* Modal Body */}
        <div className="p-8 space-y-8 overflow-y-auto">
          <div className="space-y-4">
             <span className="ojs-section-label">Select Decision</span>
             <div className="space-y-2">
                {decisions.map((opt) => (
                   <label 
                     key={opt.value}
                     className={`flex items-center gap-3 px-4 py-3 border border-[#ddd] cursor-pointer transition-all
                       ${decision === opt.value ? 'bg-[#fcfcfc] border-[#007ab2] ring-1 ring-[#007ab2]' : 'hover:bg-[#f8f8f8]'}
                     `}
                   >
                     <input 
                        type="radio" 
                        name="decision" 
                        value={opt.value}
                        checked={decision === opt.value}
                        onChange={() => setDecision(opt.value as DecisionType)}
                        className="w-4 h-4 border-[#ccc] text-[#007ab2]"
                     />
                     <span className={`text-[13px] font-bold ${decision === opt.value ? 'text-[#007ab2]' : 'text-[#333]'}`}>{opt.label}</span>
                   </label>
                ))}
             </div>
          </div>

          <div className="space-y-3">
             <div className="flex items-center justify-between">
                <label className="ojs-section-label">Email Content to Author</label>
                {loadingTemplate && (
                    <span className="text-[10px] font-bold text-[#007ab2] animate-pulse uppercase tracking-widest">Loading template...</span>
                )}
             </div>
             <div className="relative">
                <textarea 
                    rows={10}
                    value={comments}
                    onChange={e => setComments(e.target.value)}
                    className={`ojs-input min-h-[200px] ${loadingTemplate ? 'opacity-50 cursor-wait' : ''}`}
                    placeholder="Enter editorial justification and required revisions..."
                    disabled={loadingTemplate}
                />
             </div>
             <p className="text-[11px] text-[#999] font-bold italic uppercase tracking-tight">This message will be sent to authors upon confirmation.</p>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="bg-[#f8f8f8] px-6 py-4 border-t border-[#ddd] flex justify-end gap-3">
          <button onClick={onClose} className="ojs-btn ojs-btn-secondary px-8">Cancel</button>
          <button 
            onClick={handleSubmit}
            disabled={!decision || submitting}
            className="ojs-btn ojs-btn-primary px-10"
          >
            {submitting ? "Processing..." : "Record Decision"}
          </button>
        </div>
      </div>
    </div>
  );
}
