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
    <div className="max-w-2xl mx-auto space-y-8">
      <div>
        <h2 className="text-xl font-bold text-slate-900 mb-2">Enter Metadata</h2>
        <p className="text-slate-500 text-sm">Provide details about your submission to help us identify and index it.</p>
      </div>

      <div className="space-y-6">
         <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700">Title of Article</label>
            <input 
                type="text" 
                value={data.title}
                onChange={(e) => updateData({ title: e.target.value })}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                placeholder="e.g. Analysis of Neural Networks in Biomedicine"
            />
         </div>

         <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700">Abstract</label>
            <textarea 
                value={data.abstract}
                onChange={(e) => updateData({ abstract: e.target.value })}
                rows={6}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all resize-none"
                placeholder="Paste your abstract here..."
            />
         </div>

         <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700">Keywords</label>
            <input 
                type="text" 
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                placeholder="Press 'Enter' to add keywords (Coming soon)"
                disabled
            />
            <p className="text-xs text-slate-400">Separate keywords with commas.</p>
         </div>
      </div>

      <div className="pt-8 flex justify-between">
        <button onClick={onBack} className="px-6 py-2.5 text-slate-500 font-bold hover:text-slate-800">
            Back
        </button>
        <button 
          onClick={onNext}
          disabled={!data.title || !data.abstract}
          className="px-8 py-3 bg-indigo-600 text-white font-bold rounded-xl shadow-lg shadow-indigo-200 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
        >
          Save and Continue
        </button>
      </div>
    </div>
  );
}
