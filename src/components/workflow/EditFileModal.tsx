"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { updateSubmissionFileMetadata } from "@/app/actions/upload-actions";

type FileType = "MANUSCRIPT" | "SUPPLEMENTARY" | "APPENDIX" | "REVIEW_ATTACHMENT" | "PRODUCTION_READY";

interface EditFileModalProps {
  submissionId: string;
  file: {
    id: string;
    originalName: string | null;
    type: string;
  };
  onClose: () => void;
  onComplete: () => void;
}

export default function EditFileModal({ submissionId, file, onClose, onComplete }: EditFileModalProps) {
  const [formData, setFormData] = useState({
    originalName: file.originalName || "",
    type: file.type || "MANUSCRIPT"
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setLoading(true);
    try {
      await updateSubmissionFileMetadata(file.id, submissionId, {
        originalName: formData.originalName,
        type: formData.type as any // Cast to FileType
      });
      onComplete();
    } catch (e) {
      alert("Failed to update file details");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-[2px] z-[100] flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-lg flex flex-col border border-[#cbd5e1] shadow-2xl rounded-sm">
        {/* Header */}
        <div className="flex justify-between items-center px-4 py-3 bg-[#f8f9fa] border-b border-[#cbd5e1]">
          <h2 className="text-[11px] font-bold text-slate-700 uppercase tracking-widest">Edit File</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-red-600 transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
            <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Filename *</label>
                <input 
                    type="text" 
                    className="ojs-input" 
                    value={formData.originalName}
                    onChange={(e) => setFormData({ ...formData, originalName: e.target.value })}
                />
            </div>
            <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Article Component *</label>
                <select
                  className="ojs-input"
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                >
                  <option value="MANUSCRIPT">Article Text</option>
                  <option value="SUPPLEMENTARY">Research Materials</option>
                  <option value="APPENDIX">Other</option>
                  {/* Additional types can be added if needed based on stage */}
                </select>
            </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-[#cbd5e1] flex justify-end gap-2 bg-[#f8f9fa]">
          <button
            onClick={onClose}
            className="ojs-btn ojs-btn-secondary"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="ojs-btn ojs-btn-primary"
          >
            {loading ? 'Saving...' : 'Save'}
          </button>
        </div>
      </div>
    </div>
  );
}
