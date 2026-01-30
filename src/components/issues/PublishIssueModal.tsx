"use client";

import { useState } from "react";
import { X } from "lucide-react";

interface PublishIssueModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (sendEmail: boolean) => Promise<void>;
}

export default function PublishIssueModal({ isOpen, onClose, onConfirm }: PublishIssueModalProps) {
  const [sendEmail, setSendEmail] = useState(true);
  const [loading, setLoading] = useState(false);

  const handleConfirm = async () => {
    setLoading(true);
    try {
      await onConfirm(sendEmail);
      onClose();
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-sm shadow-2xl w-full max-w-lg flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
           <h2 className="text-lg font-bold text-slate-800">Publish Issue</h2>
           <button onClick={onClose} className="text-slate-500 hover:text-slate-700">
              <X className="w-5 h-5" />
           </button>
        </div>

        {/* content */}
        <div className="p-6 space-y-6">
           <label className="flex items-center gap-3 cursor-pointer">
              <input 
                type="checkbox" 
                checked={sendEmail}
                onChange={e => setSendEmail(e.target.checked)}
                className="w-4 h-4 rounded-sm border-slate-300 text-[#007ab2] focus:ring-[#007ab2]"
              />
              <span className="text-slate-700 font-medium">Send an email about this to all registered users.</span>
           </label>

           <p className="text-slate-800 font-medium">Are you sure you want to publish the new issue?</p>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 px-6 py-4 border-t border-slate-100">
          <button 
            type="button" 
            onClick={handleConfirm}
            disabled={loading}
            className="ojs-btn ojs-btn-primary bg-[#007ab2] text-white px-4 py-1.5 text-sm uppercase font-bold hover:bg-[#006a9a]"
          >
            {loading ? "Processing..." : "OK"}
          </button>
          <button 
            type="button" 
            onClick={onClose}
            className="ojs-btn bg-white border border-[#be1c29] text-[#be1c29] px-4 py-1.5 text-sm uppercase font-bold hover:bg-red-50"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
