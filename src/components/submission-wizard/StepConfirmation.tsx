"use client";

import { finalizeSubmission } from "@/app/actions/submission-actions"; // Changed from submitArticle
import { useState } from "react";
import { WizardData } from "./SubmissionWizard";

interface StepProps {
  onNext: (id: string) => void;
  onBack: () => void;
  data: WizardData;
  submissionId: string;
}

export default function StepConfirmation({ onNext, onBack, data, submissionId }: StepProps) {
  const [submitting, setSubmitting] = useState(false);

  const handleFinish = async () => {
    setSubmitting(true);
    try {
        const finalId = await finalizeSubmission(submissionId, {
            title: data.title,
            abstract: data.abstract,
            tempFileId: null // No longer needed as file is already attached
        });
        onNext(finalId);
    } catch (error) {
        console.error(error);
        alert("Failed to submit. Please try again.");
    } finally {
        setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 font-sans text-[#333]">
      <div className="space-y-4">
        <h3 className="ojs-section-header">Confirmation</h3>
        <p className="text-[14px] leading-relaxed">
            Please details below and confirm that you are ready to finish your submission.
        </p>

        <div className="bg-[#fcfcfc] border border-[#ddd] p-6 space-y-2 text-[14px]">
             <div className="grid grid-cols-[120px_1fr] py-2 border-b border-[#eee]">
                 <div className="font-bold text-[#333]">Title</div>
                 <div className="text-[#666]">{data.title}</div>
             </div>
             <div className="grid grid-cols-[120px_1fr] py-2 border-b border-[#eee]">
                 <div className="font-bold text-[#333]">Abstract</div>
                 <div className="text-[#666] line-clamp-3">{data.abstract}</div>
             </div>
             <div className="grid grid-cols-[120px_1fr] py-2">
                 <div className="font-bold text-[#333]">File</div>
                 <div className="text-[#007ab2]">{data.fileName}</div>
             </div>
        </div>
      </div>

      <div className="pt-6 border-t border-[#eee] flex justify-between">
        <button onClick={onBack} disabled={submitting} className="text-[#007ab2] text-[13px] hover:underline font-bold disabled:opacity-50">
            &larr; Back
        </button>
        <button 
          onClick={handleFinish}
          disabled={submitting}
          className="ojs-btn ojs-btn-primary px-6 flex items-center gap-2"
        >
          {submitting ? "Submitting..." : "Finish Submission"}
        </button>
      </div>
    </div>
  );
}
