"use client";

import { submitArticle } from "@/app/actions/submission-actions";
import { useState } from "react";
import { WizardData } from "./SubmissionWizard";

interface StepProps {
  onNext: (id: string) => void;
  onBack: () => void;
  data: WizardData;
  journalId: string;
}

export default function StepConfirmation({ onNext, onBack, data, journalId }: StepProps) {
  const [submitting, setSubmitting] = useState(false);

  const handleFinish = async () => {
    setSubmitting(true);
    try {
        const submissionId = await submitArticle(journalId, {
            title: data.title,
            abstract: data.abstract,
            // In real app, we would link the uploaded fileId here
            tempFileId: data.fileId 
        });
        onNext(submissionId);
    } catch (error) {
        console.error(error);
        alert("Failed to submit. Please try again.");
    } finally {
        setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Ready to Submit?</h2>
        <p className="text-slate-500">Please review your details before finalizing your submission.</p>
      </div>

      <div className="bg-slate-50 rounded-2xl border border-slate-200 p-8 space-y-6">
         <div>
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Title</div>
            <div className="font-bold text-slate-900 text-lg">{data.title}</div>
         </div>
         <div>
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Upload</div>
            <div className="font-mono text-slate-700">{data.fileName}</div>
         </div>
         <div>
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Abstract</div>
            <div className="text-slate-600 text-sm leading-relaxed line-clamp-4">{data.abstract}</div>
         </div>
      </div>

      <div className="pt-8 flex justify-between items-center">
        <button onClick={onBack} disabled={submitting} className="px-6 py-2.5 text-slate-500 font-bold hover:text-slate-800 disabled:opacity-50">
            Back
        </button>
        <button 
          onClick={handleFinish}
          disabled={submitting}
          className="px-8 py-3 bg-emerald-600 text-white font-bold rounded-xl shadow-lg shadow-emerald-200 hover:bg-emerald-700 disabled:opacity-50 transition-all flex items-center gap-2"
        >
          {submitting ? "Submitting..." : "Finish Submission"}
        </button>
      </div>
    </div>
  );
}
