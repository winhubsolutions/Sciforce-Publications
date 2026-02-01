"use client";

import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { updatePublicationMetadata } from "@/app/actions/publication-actions";

export default function PublicationReferencesPanel({ submission, onUpdate }: { submission: any, onUpdate: () => void }) {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  
  const [citations, setCitations] = useState(submission.citations || "");

  const handleSave = async () => {
    setLoading(true);
    setSuccess(false);
    
    try {
      const result = await updatePublicationMetadata(submission.id, {
        citations
      });

      if (result.success) {
        setSuccess(true);
        onUpdate();
        setTimeout(() => setSuccess(false), 3000);
      }
    } catch (err) {
      console.error(err);
      alert("Failed to save references.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
        <div className="space-y-2">
            <label className="block text-sm font-bold text-slate-700">References</label>
            <p className="text-sm text-slate-600 mb-2">
                Enter each reference on a new line so that they can be extracted and recorded separately.
            </p>
            <textarea 
                value={citations}
                onChange={(e) => setCitations(e.target.value)}
                className="ojs-input w-full h-[300px] font-mono text-sm"
            />
        </div>

        <div className="pt-4 border-t border-slate-200 flex justify-end items-center gap-3">
             {success && <span className="text-emerald-600 text-sm font-bold flex items-center gap-1"><CheckCircle2 className="w-4 h-4" /> Saved</span>}
             <button 
                onClick={handleSave} 
                disabled={loading}
                className="ojs-btn ojs-btn-primary"
             >
                {loading ? 'Saving...' : 'Save'}
             </button>
        </div>
    </div>
  );
}
