"use client";

import { WizardData } from "./SubmissionWizard";

interface StepProps {
  onNext: () => void;
  onBack: () => void;
  data: WizardData;
  updateData: (d: Partial<WizardData>) => void;
}

export default function StepMetadata({ onNext, onBack, data, updateData }: StepProps) {
  return (
    <div className="max-w-4xl mx-auto space-y-8 font-sans text-[#333]">
      <div className="space-y-4">
        <h3 className="ojs-section-header">Enter Metadata</h3>
        <p className="text-[14px] leading-relaxed">
            Please provide the following details to help us index your submission.
        </p>

        <div className="bg-[#fcfcfc] border border-[#ddd] p-8 space-y-6">
             {/* Title */}
             <div className="space-y-1">
                <label className="text-[14px] font-bold text-[#333]">Title <span className="text-red-600">*</span></label>
                <input 
                    type="text" 
                    value={data.title}
                    onChange={(e) => updateData({ title: e.target.value })}
                    className="w-full px-3 py-2 border border-[#999] rounded-sm text-[13px] focus:border-[#007ab2] focus:ring-1 focus:ring-[#007ab2] outline-none"
                    placeholder="Enter the title of your manuscript"
                />
             </div>

             {/* Abstract */}
             <div className="space-y-1">
                <label className="text-[14px] font-bold text-[#333]">Abstract <span className="text-red-600">*</span></label>
                <div className="border border-[#999] bg-white">
                    <div className="bg-[#f5f5f5] px-3 py-1 border-b border-[#ddd] text-[11px] font-bold text-[#666] uppercase">
                        English
                    </div>
                    <textarea 
                        value={data.abstract}
                        onChange={(e) => updateData({ abstract: e.target.value })}
                        rows={8}
                        className="w-full px-3 py-2 text-[13px] outline-none resize-y min-h-[150px]"
                        placeholder=""
                    />
                </div>
             </div>

             {/* Keywords */}
             <div className="space-y-1">
                <label className="text-[14px] font-bold text-[#333]">Keywords</label>
                <p className="text-[12px] text-[#666] mb-2">
                    Press &apos;Enter&apos; after each keyword.
                </p>
                <input 
                    type="text" 
                    className="w-full px-3 py-2 border border-[#999] rounded-sm text-[13px] bg-[#eee] cursor-not-allowed"
                    placeholder="Interactive keywords coming soon..."
                    disabled
                />
             </div>
      </div>
    </div>

      <div className="pt-6 border-t border-[#eee] flex justify-between">
        <button onClick={onBack} className="text-[#007ab2] text-[13px] hover:underline font-bold">
            &larr; Back
        </button>
        <button 
          onClick={onNext}
          disabled={!data.title || !data.abstract}
          className="ojs-btn ojs-btn-primary px-6"
        >
          Save and Continue
        </button>
      </div>
    </div>
  );
}
