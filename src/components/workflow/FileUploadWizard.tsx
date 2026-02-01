"use client";

import { useState } from "react";
import { X, Upload, FileText, CheckCircle } from "lucide-react";
import { uploadSubmissionFile } from "@/app/actions/upload-actions";

interface FileUploadWizardProps {
  submissionId: string;
  onClose: () => void;
  onComplete: () => void;
}

type FileComponent = "MANUSCRIPT" | "SUPPLEMENTARY" | "APPENDIX";

export default function FileUploadWizard({ submissionId, onClose, onComplete }: FileUploadWizardProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  
  const [formData, setFormData] = useState({
    isRevision: false,
    revisionOf: "",
    component: "MANUSCRIPT" as FileComponent,
    fileUrl: ""
  });

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  const handleContinue = async () => {
    if (step === 1) {
      if (!selectedFile) {
        alert("Please select a file");
        return;
      }
      setStep(2);
    } else if (step === 2) {
      setStep(3);
    } else if (step === 3) {
      // Upload file
      setUploading(true);
      try {
        const formDataObj = new FormData();
        formDataObj.append('file', selectedFile!);
        formDataObj.append('submissionId', submissionId);
        formDataObj.append('component', formData.component);
        await uploadSubmissionFile(formDataObj); // Wait for upload
        
        // Success
        onComplete();
      } catch (err) {
        alert('Error uploading file');
      } finally {
        setUploading(false);
      }
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep((step - 1) as 1 | 2);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-[2px] z-[100] flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-2xl flex flex-col border border-[#cbd5e1] shadow-2xl rounded-sm max-h-[90vh]">
        {/* Header */}
        <div className="flex justify-between items-center px-4 py-3 bg-[#f8f9fa] border-b border-[#cbd5e1]">
          <h2 className="text-[11px] font-bold text-slate-700 uppercase tracking-widest">Upload Submission File</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-red-600 transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Step Indicator (OJS Style) */}
        <div className="px-6 py-4 border-b border-[#eee] bg-white">
          <div className="flex items-center justify-between max-w-md mx-auto relative">
             {/* Progress Line */}
             <div className="absolute top-1/2 left-0 w-full h-[1px] bg-[#eee] -translate-y-1/2 z-0" />
             
             <StepNode active={step >= 1} current={step === 1} number={1} label="Upload" />
             <StepNode active={step >= 2} current={step === 2} number={2} label="Review" />
             <StepNode active={step >= 3} current={step === 3} number={3} label="Confirm" />
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-8">
          {step === 1 && (
            <div className="space-y-6">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Article Component *</label>
                <select
                  className="ojs-input"
                  value={formData.component}
                  onChange={(e) => setFormData({ ...formData, component: e.target.value as FileComponent })}
                >
                  <option value="MANUSCRIPT">Article Text</option>
                  <option value="SUPPLEMENTARY">Research Materials</option>
                  <option value="APPENDIX">Other</option>
                </select>
              </div>

              <div
                className={`border-2 border-dashed rounded-sm p-12 text-center transition-all cursor-pointer group 
                    ${selectedFile ? 'border-emerald-200 bg-emerald-50/20' : 'border-slate-200 bg-slate-50/50 hover:border-[#007ab2] hover:bg-white'}
                `}
                onDrop={handleDrop}
                onDragOver={(e) => e.preventDefault()}
                onClick={() => document.getElementById('file-input')?.click()}
              >
                {selectedFile ? (
                  <div className="space-y-3">
                    <CheckCircle className="w-10 h-10 text-emerald-500 mx-auto" />
                    <div>
                        <p className="text-xs font-bold text-slate-800">{selectedFile.name}</p>
                        <p className="text-[10px] text-slate-400 font-bold uppercase mt-1">
                          {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                        </p>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedFile(null);
                      }}
                      className="text-[10px] font-bold text-red-600 uppercase hover:underline"
                    >
                      Change File
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <Upload className="w-10 h-10 text-slate-300 mx-auto group-hover:text-[#007ab2] transition-colors" />
                    <div>
                        <p className="text-xs font-bold text-slate-600 uppercase tracking-wider">Drag and drop a file here</p>
                        <p className="text-[10px] text-slate-400 font-bold mt-1">OR CLICK TO BROWSE</p>
                    </div>
                  </div>
                )}
                <input
                  id="file-input"
                  type="file"
                  className="hidden"
                  onChange={handleFileSelect}
                  accept=".pdf,.doc,.docx,.txt"
                />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div className="ojs-box">
                <div className="ojs-box-header px-4 py-2 border-b">Review File Details</div>
                <div className="p-4 space-y-4">
                  <DetailRow label="Filename" value={selectedFile?.name || ""} />
                  <DetailRow label="Size" value={`${(selectedFile?.size! / 1024 / 1024).toFixed(2)} MB`} />
                  <DetailRow label="Component" value={formData.component.replace('_', ' ')} />
                </div>
              </div>

              <div className="bg-[#f1f5f9] p-4 text-[11px] text-slate-600 font-medium leading-relaxed border-l-4 border-slate-300">
                Please ensure you are uploading the correct file. If this is a revision of an existing file, you can manage revisions after upload in the files list.
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6 text-center py-4">
                <div className="inline-flex p-4 rounded-full bg-emerald-50 border border-emerald-100 mb-2">
                    <CheckCircle className="w-12 h-12 text-emerald-500" />
                </div>
                <div className="space-y-2">
                    <h3 className="text-sm font-bold text-slate-800 uppercase tracking-tight">Ready to Upload</h3>
                    <p className="text-xs text-slate-500 max-w-xs mx-auto">
                      All details are reviewed. Click complete to finish the upload process.
                    </p>
                </div>
                
                <div className="max-w-sm mx-auto ojs-box p-4 text-left flex items-center gap-3">
                   <div className="p-2 bg-slate-100 rounded">
                      <FileText className="w-6 h-6 text-slate-400" />
                   </div>
                   <div className="overflow-hidden">
                      <div className="text-xs font-bold text-slate-800 truncate">{selectedFile?.name}</div>
                      <div className="text-[10px] font-bold text-slate-400 uppercase">{formData.component}</div>
                   </div>
                </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-[#cbd5e1] flex justify-between bg-[#f8f9fa]">
          <button
            onClick={step === 1 ? onClose : handleBack}
            className="ojs-btn ojs-btn-secondary"
          >
            {step === 1 ? 'Cancel' : 'Back'}
          </button>
          <button
            onClick={handleContinue}
            disabled={uploading || (step === 1 && !selectedFile)}
            className="ojs-btn ojs-btn-primary"
          >
            {uploading ? 'Processing...' : step === 3 ? 'Complete' : 'Continue'}
          </button>
        </div>
      </div>
    </div>
  );
}

function StepNode({ active, current, number, label }: { active: boolean; current: boolean; number: number; label: string }) {
    return (
        <div className="flex flex-col items-center gap-1.5 z-10">
            <div className={`
                w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-black transition-all border-2
                ${current ? 'bg-[#007ab2] text-white border-[#007ab2] scale-110 shadow-sm' : 
                  active ? 'bg-white text-[#007ab2] border-[#007ab2]' : 'bg-white text-slate-300 border-[#eee]'}
            `}>
                {number}
            </div>
            <span className={`text-[9px] font-bold uppercase tracking-widest ${active ? 'text-slate-700' : 'text-slate-300'}`}>{label}</span>
        </div>
    );
}

function DetailRow({ label, value }: { label: string; value: string }) {
    return (
        <div className="flex justify-between items-baseline gap-4">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest shrink-0">{label}</span>
            <div className="border-b border-dotted border-slate-200 flex-1 h-[1px]" />
            <span className="text-xs font-bold text-slate-800 break-all text-right">{value}</span>
        </div>
    );
}
