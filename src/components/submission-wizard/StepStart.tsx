"use client";

// Basic type for data passed between steps
interface WizardProps {
  onNext: () => void;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  data: any; 
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  updateData: (d: any) => void;
}

export default function StepStart({ onNext, data, updateData }: WizardProps) {
  const requirements = [
    "The submission has not been previously published, nor is it before another journal for consideration.",
    "The submission file is in OpenOffice, Microsoft Word, or RTF document file format.",
    "Where available, URLs for the references have been provided.",
    "The text is single-spaced; uses a 12-point font; employs italics, rather than underlining (except with URL addresses).",
    "The text adheres to the stylistic and bibliographic requirements outlined in the Author Guidelines."
  ];

  const handleCheck = (checked: boolean) => {
    updateData({ requirementsChecked: checked });
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div>
        <h2 className="text-xl font-bold text-slate-900 mb-2">Submission Requirements</h2>
        <p className="text-slate-500 text-sm">You must check the box below to acknowledge that you have read and met the requirements.</p>
      </div>

      <div className="space-y-4">
        <label className="flex items-start gap-4 p-4 border border-slate-200 rounded-2xl hover:bg-slate-50 cursor-pointer transition-colors">
          <div className="pt-0.5">
             <input 
                type="checkbox" 
                className="w-5 h-5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                checked={data.requirementsChecked}
                onChange={(e) => handleCheck(e.target.checked)}
             />
          </div>
          <div className="space-y-3">
             <span className="font-bold text-slate-800">I confirm that the following requirements are met:</span>
             <ul className="list-disc pl-4 space-y-1 text-sm text-slate-600">
                {requirements.map((req, i) => (
                    <li key={i}>{req}</li>
                ))}
             </ul>
          </div>
        </label>
      </div>

      <div className="pt-8 flex justify-end">
        <button 
          onClick={onNext}
          disabled={!data.requirementsChecked}
          className="px-8 py-3 bg-indigo-600 text-white font-bold rounded-xl shadow-lg shadow-indigo-200 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
        >
          Begin Submission
        </button>
      </div>
    </div>
  );
}
