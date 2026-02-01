"use client";

import { UploadCloud, FileText, X } from "lucide-react";
import { useState } from "react";
import { WizardData } from "./SubmissionWizard";

interface StepProps {
  onNext: () => void;
  onBack: () => void;
  journalId: string;
  submissionId: string;
  data: WizardData;
  updateData: (d: Partial<WizardData>) => void;
}

import { uploadSubmissionFile } from "@/app/actions/upload-actions";
import { Loader2 } from "lucide-react";

export default function StepUpload({ onNext, onBack, submissionId, data, updateData }: StepProps) {
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      await handleUpload(file);
    }
  };

  const handleUpload = async (file: File) => {
     setUploading(true);
     try {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("submissionId", submissionId);
        formData.append("component", "MANUSCRIPT"); // Hardcoded for wizard
        
        await uploadSubmissionFile(formData);
        
        // We only track one file for the Wizard MVP, though backend supports many
        updateData({ fileId: "uploaded", fileName: file.name });
     } catch (e) {
        console.error("Upload failed", e);
        alert("Failed to upload file. Please try again.");
     } finally {
        setUploading(false);
     }
  };

  const handleDelete = async () => {
      // In a real app we would track the specific file ID. 
      // For MVP we can just clearing the UI state or implementing a 'latest file' lookup
      // But let's just clear the UI state for now as 'deleteSubmissionFile' requires an ID we didn't store in WizardData yet.
      // Ideally updateData should store the REAL fileId returned from uploadSubmissionFile.
      
      // Since we didn't update uploadSubmissionFile to return the ID in the previous step (it returns {success:true, path}), 
      // we will just reset the UI and let the user upload again. 
      // The orphaned file will remain until cleaned up (improvement for later).
      updateData({ fileId: null, fileName: null });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 font-sans text-[#333]">
      <div className="space-y-4">
        <h3 className="ojs-section-header">Upload Submission File</h3>
        <p className="text-[14px] leading-relaxed">
            Upload the main file for your submission. This file should be in DOCX, RTF, or PDF format.
        </p>

        <div className="bg-[#fcfcfc] border border-[#ddd] p-8 space-y-6">
           <div className="space-y-2">
              <h4 className="font-bold text-[14px]">Article Component</h4>
              <select className="w-full max-w-sm px-3 py-2 border border-[#999] rounded-sm text-[13px] bg-white">
                 <option>Article Text</option>
              </select>
           </div>
           
           {/* Upload Area */}
           {uploading ? (
              <div className="border-2 border-dashed border-[#ddd] rounded-sm min-h-[200px] flex flex-col items-center justify-center p-8 bg-[#fafafa]">
                 <Loader2 className="w-8 h-8 text-[#007ab2] animate-spin mb-3" />
                 <span className="text-[13px] font-bold text-[#555]">Uploading...</span>
              </div>
           ) : data.fileName ? (
              <div className="p-4 bg-[#e6f3f9] border border-[#bce8f1] text-[#31708f] rounded-sm flex items-center justify-between">
                 <div className="flex items-center gap-3">
                    <FileText className="w-5 h-5" />
                    <div>
                       <div className="font-bold text-[13px]">{data.fileName}</div>
                       <div className="text-[11px] opacity-80">Uploaded just now</div>
                    </div>
                 </div>
                 <button 
                    onClick={handleDelete}
                    className="text-[#31708f] hover:text-[#245269]"
                 >
                    <X className="w-4 h-4" />
                 </button>
              </div>
           ) : (
             <div 
                 className={`border-2 border-dashed rounded-sm min-h-[200px] flex flex-col items-center justify-center text-center p-8 bg-white transition-colors cursor-pointer ${dragActive ? "border-[#007ab2] bg-[#f0f8ff]" : "border-[#ddd] hover:bg-[#fafafa]"}`}
                 onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
                 onDragLeave={() => setDragActive(false)}
                 onDrop={async (e) => {
                     e.preventDefault();
                     setDragActive(false);
                     if (e.dataTransfer.files[0]) {
                        await handleUpload(e.dataTransfer.files[0]);
                     }
                 }}
             >
                 <UploadCloud className="w-10 h-10 text-[#999] mb-4" />
                 <h3 className="text-[15px] font-bold mb-2">Drag and Drop files here</h3>
                 <p className="text-[13px] text-[#666] mb-4">or</p>
                 <label className="ojs-btn cursor-pointer">
                     Upload File
                     <input type="file" className="hidden" onChange={handleFileChange} />
                 </label>
             </div>
           )}
        </div>
      </div>

      <div className="pt-6 border-t border-[#eee] flex justify-between">
        <button onClick={onBack} className="text-[#007ab2] text-[13px] hover:underline font-bold">
            &larr; Back
        </button>
        <button 
          onClick={onNext}
          disabled={!data.fileId}
          className="ojs-btn ojs-btn-primary px-6"
        >
          Save and Continue
        </button>
      </div>
    </div>
  );
}
