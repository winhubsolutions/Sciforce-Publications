"use client";

import { useState, useEffect } from "react";
import { X, Upload, Check } from "lucide-react";
import { uploadGalleyFile } from "@/app/actions/upload-actions";

interface GalleyModalProps {
  isOpen: boolean;
  onClose: () => void;
  submissionId: string;
  onSuccess: () => void;
}

export default function GalleyModal({ isOpen, onClose, submissionId, onSuccess }: GalleyModalProps) {
  const [loading, setLoading] = useState(false);
  const [label, setLabel] = useState("PDF");
  const [file, setFile] = useState<File | null>(null);

  useEffect(() => {
    if (isOpen) {
      setLabel("PDF");
      setFile(null);
    }
  }, [isOpen]);

  const handleUpload = async () => {
    if (!file) return;
    setLoading(true);
    
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("submissionId", submissionId);
      formData.append("label", label);

      const res = await uploadGalleyFile(formData);
      if (res.success) {
        onSuccess();
        onClose();
      }
    } catch (err) {
      console.error(err);
      alert("Failed to upload galley.");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-md overflow-hidden flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#ddd] bg-[#f8f8f8]">
          <h3 className="text-[14px] font-black text-[#333] uppercase tracking-tight">Create New Galley</h3>
          <button onClick={onClose} className="text-[#999] hover:text-[#333]">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="space-y-2">
            <label className="block text-xs font-black text-slate-700 uppercase tracking-wider">Galley Label</label>
            <input
              type="text"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              className="ojs-input w-full"
              placeholder="e.g. PDF, HTML, XML"
            />
            <p className="text-[10px] text-slate-500 italic">The label is used to identify the publication format (e.g. PDF).</p>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-black text-slate-700 uppercase tracking-wider">File</label>
            <div className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${file ? 'border-emerald-200 bg-emerald-50/30' : 'border-slate-200 hover:border-[#007ab2]/50'}`}>
               {!file ? (
                 <div className="space-y-3">
                    <Upload className="w-8 h-8 text-slate-300 mx-auto" />
                    <div className="text-[13px] text-slate-500">
                      <label className="text-[#007ab2] font-bold cursor-pointer hover:underline">
                        Upload a file
                        <input type="file" className="hidden" onChange={(e) => setFile(e.target.files?.[0] || null)} />
                      </label>
                      {" or drag and drop"}
                    </div>
                    <p className="text-[10px] text-slate-400">PDF, HTML or XML preferred</p>
                 </div>
               ) : (
                 <div className="flex items-center justify-between bg-white p-3 rounded border border-emerald-200">
                    <div className="flex items-center gap-3 text-left">
                       <Check className="w-5 h-5 text-emerald-500" />
                       <div>
                          <p className="text-xs font-bold text-slate-700 truncate max-w-[200px]">{file.name}</p>
                          <p className="text-[10px] text-slate-400">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                       </div>
                    </div>
                    <button onClick={() => setFile(null)} className="text-[10px] font-black text-red-600 uppercase hover:underline">Change</button>
                 </div>
               )}
            </div>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-[#ddd] bg-[#f8f8f8] flex justify-end gap-3">
          <button onClick={onClose} className="ojs-btn ojs-btn-secondary">
            Cancel
          </button>
          <button 
            onClick={handleUpload} 
            disabled={loading || !file}
            className="ojs-btn ojs-btn-primary"
          >
            {loading ? 'Uploading...' : 'Upload Galley'}
          </button>
        </div>
      </div>
    </div>
  );
}
