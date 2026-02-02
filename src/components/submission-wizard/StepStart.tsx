"use client";

interface WizardProps {
  onNext: () => void;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  data: any; 
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  updateData: (d: any) => void;
  loading?: boolean;
  settings?: {
    authorGuidelines?: string;
    submissionChecklist?: string[];
  };
}

export default function StepStart({ onNext, data, updateData, loading, settings }: WizardProps) {
  const requirements = settings?.submissionChecklist && settings.submissionChecklist.length > 0 
    ? settings.submissionChecklist 
    : [
        "The submission has not been previously published, nor is it before another journal for consideration (or an explanation has been provided in Comments to the Editor).",
        "The submission file is in OpenOffice, Microsoft Word, or RTF document file format.",
        "Where available, URLs for the references have been provided.",
        "The text is single-spaced; uses a 12-point font; employs italics, rather than underlining (except with URL addresses); and all illustrations, figures, and tables are placed within the text at the appropriate points, rather than at the end.",
        "The text adheres to the stylistic and bibliographic requirements outlined in the Author Guidelines."
      ];

  const handleCheck = (checked: boolean) => {
    updateData({ requirementsChecked: checked });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 font-sans text-[#333]">
      <div className="space-y-4">
         <h3 className="ojs-section-header">Submission Requirements</h3>
         <p className="text-[14px] leading-relaxed">
            You must read and acknowledge that you&apos;ve completed the requirements below before proceeding.
         </p>
         
         <div className="bg-[#fcfcfc] border border-[#ddd] p-6 space-y-4">
             <ul className="list-disc pl-5 space-y-2 text-[13px] text-[#333]">
                {requirements.map((req, i) => (
                    <li key={i} className="pl-1">{req}</li>
                ))}
             </ul>

             <label className="flex items-start gap-3 pt-4 border-t border-[#eee] cursor-pointer">
                <input 
                    type="checkbox" 
                    className="mt-1 w-4 h-4 text-[#007ab2] border-gray-300 rounded focus:ring-[#007ab2]"
                    checked={data.requirementsChecked}
                    onChange={(e) => handleCheck(e.target.checked)}
                />
                <span className="text-[13px] font-bold">
                    Yes, my submission meets all of these requirements.
                </span>
             </label>
         </div>
      </div>

      <div className="pt-6 border-t border-[#eee] flex justify-end">
        <button 
          onClick={onNext}
          disabled={!data.requirementsChecked || loading}
          className="ojs-btn ojs-btn-primary px-6 flex items-center gap-2"
        >
          {loading ? "Initializing..." : "Begin Submission"}
        </button>
      </div>
    </div>
  );
}
