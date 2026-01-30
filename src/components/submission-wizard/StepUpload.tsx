"use client";

import { UploadCloud, FileText, X } from "lucide-react";
import { useState } from "react";
import { WizardData } from "./SubmissionWizard";

interface StepProps {
  onNext: () => void;
  onBack: () => void;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  journalId: string;
  data: WizardData;
  updateData: (d: Partial<WizardData>) => void;
}

// Mock upload function (replace with real server action later if needed or integrate generic FileUpload)
// For OJS parity, we need to categorize files, but for MVP sticking to "Submission File"
export default function StepUpload({ onNext, onBack, data, updateData }: StepProps) {
  const [dragActive, setDragActive] = useState(false);

  // In a real implementation effectively uploading to blob storage and getting an ID
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Simulate upload
      updateData({ fileId: "temp-file-id", fileName: file.name });
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div>
        <h2 className="text-xl font-bold text-slate-900 mb-2">Upload Submission File</h2>
        <p className="text-slate-500 text-sm">Upload your primary manuscript file (DOCX, RTF, or PDF).</p>
      </div>

      {data.fileName ? (
         <div className="p-4 bg-indigo-50 border border-indigo-100 rounded-xl flex items-center justify-between">
            <div className="flex items-center gap-3">
               <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center text-indigo-600">
                  <FileText className="w-5 h-5" />
               </div>
               <div>
                  <div className="font-bold text-indigo-900">{data.fileName}</div>
                  <div className="text-xs text-indigo-600">Article Component • {new Date().toLocaleDateString()}</div>
               </div>
            </div>
            <button 
               onClick={() => updateData({ fileId: null, fileName: null })}
               className="p-2 hover:bg-indigo-100 rounded-lg text-indigo-700"
            >
               <X className="w-5 h-5" />
            </button>
         </div>
      ) : (
        <div 
            className={`border-2 border-dashed rounded-2xl h-64 flex flex-col items-center justify-center text-center p-8 transition-colors ${dragActive ? "border-indigo-500 bg-indigo-50" : "border-slate-200 hover:border-indigo-300"}`}
            onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
            onDragLeave={() => setDragActive(false)}
            onDrop={(e) => {
                e.preventDefault();
                setDragActive(false);
                // Handle drop logic mock
                if (e.dataTransfer.files[0]) updateData({ fileId: "dropped-id", fileName: e.dataTransfer.files[0].name });
            }}
        >
            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4 text-slate-400">
                <UploadCloud className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-1">Drag & drop your file here</h3>
            <p className="text-slate-400 text-sm mb-6">or click to browse from your computer</p>
            <label className="px-6 py-2.5 bg-white border border-slate-200 rounded-xl font-bold text-slate-700 hover:bg-slate-50 cursor-pointer shadow-sm">
                Select File
                <input type="file" className="hidden" onChange={handleFileChange} />
            </label>
        </div>
      )}

      <div className="pt-8 flex justify-between">
        <button onClick={onBack} className="px-6 py-2.5 text-slate-500 font-bold hover:text-slate-800">
            Back
        </button>
        <button 
          onClick={onNext}
          disabled={!data.fileId}
          className="px-8 py-3 bg-indigo-600 text-white font-bold rounded-xl shadow-lg shadow-indigo-200 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
        >
          Save and Continue
        </button>
      </div>
    </div>
  );
}
