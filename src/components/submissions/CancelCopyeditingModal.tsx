"use client";

import { useState } from "react";
import { recordDecision, DecisionType } from "@/app/actions/decision-actions";
import { SubmissionStage } from "@prisma/client";

interface CancelCopyeditingModalProps {
  submissionId: string;
  isOpen: boolean;
  onClose: () => void;
  stage: SubmissionStage;
  round?: number;
}

export default function CancelCopyeditingModal({ submissionId, isOpen, onClose, stage, round = 1 }: CancelCopyeditingModalProps) {
  const [comments, setComments] = useState("Dear Author,\n\nYour submission has been sent back to the review stage. It will undergo further review before it can be accepted for publication.\n\nKind regards,\nEditor");
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      await recordDecision(submissionId, "CANCEL_COPYEDITING", comments, stage, round);
      onClose();
    } catch (error) {
      console.error(error);
      alert("Failed to record decision.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-[1px]">
      <div className="bg-white border border-[#ddd] shadow-2xl w-full max-w-4xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="bg-[#f1f1f1] border-b border-[#ddd] px-6 py-4">
           <h3 className="text-xl font-bold text-[#333]">Cancel Copyediting</h3>
           <p className="text-sm text-[#666]">Send this submission back from the copyediting stage.</p>
        </div>

        {/* Modal Body */}
        <div className="p-8 space-y-8 overflow-y-auto">
          
          <div className="space-y-4">
             <h4 className="font-bold text-lg text-[#333]">Notify Authors</h4>
             <p className="text-sm text-[#666]">Send an email to the authors to let them know that copyediting is cancelled and their submission will undergo further editorial review.</p>
          </div>

          <div className="grid grid-cols-[300px_1fr] gap-8">
             {/* Left Column - Templates (Placeholder) */}
             <div className="space-y-2">
                <label className="font-bold text-sm text-[#333]">Email Templates</label>
                <div className="border border-[#ddd] p-3 rounded bg-[#fcfcfc] min-h-[100px]">
                    <div className="text-sm font-bold text-[#007ab2] underline cursor-pointer mb-1">Submission Sent Back from Copyediting</div>
                    <div className="text-xs text-[#666] line-clamp-2">Dear {'{recipientName}'}, Your submission, {'{submissionTitle}'}, has been sent back...</div>
                </div>
                <div className="mt-2">
                    <span className="text-xs text-[#666]">Switch to: </span>
                    <span className="text-xs text-[#007ab2] underline cursor-pointer">French</span>, <span className="text-xs text-[#007ab2] underline cursor-pointer">Spanish</span>
                </div>
             </div>

             {/* Right Column - Email Form */}
             <div className="space-y-4">
                <div className="flex items-center gap-2 border border-[#ddd] p-2 bg-white rounded-sm">
                   <span className="text-sm font-bold text-[#555] bg-[#eee] px-2 py-0.5 rounded-sm">TO:</span>
                   <span className="text-sm text-[#333] border border-[#ddd] px-2 py-0.5 rounded-full bg-[#f8f8f8]">Author Name</span>
                   <span className="ml-auto text-xs text-[#007ab2] underline cursor-pointer">Add CC/BCC</span>
                </div>

                <div className="space-y-1">
                    <label className="font-bold text-sm text-[#333]">Subject:</label>
                    <input 
                        type="text" 
                        defaultValue="Your submission has been sent back to review"
                        className="ojs-input"
                    />
                </div>

                <div>
                     <textarea 
                        rows={12}
                        value={comments}
                        onChange={e => setComments(e.target.value)}
                        className="ojs-input min-h-[300px] font-serif text-base"
                    />
                </div>
             </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="bg-[#f8f8f8] px-6 py-4 border-t border-[#ddd] flex justify-between items-center">
          <button onClick={onClose} className="ojs-btn-link text-xs">Skip this email</button> 
          <div className="flex gap-3">
             <button onClick={onClose} className="ojs-btn ojs-btn-secondary px-6">Cancel</button>
             <button 
                onClick={handleSubmit}
                disabled={submitting}
                className="ojs-btn ojs-btn-primary px-6"
             >
                {submitting ? "Processing..." : "Record Decision"}
             </button>
          </div>
        </div>
      </div>
    </div>
  );
}
