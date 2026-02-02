"use client";

import { useState } from "react";
import { CheckCircle2, Fingerprint, RefreshCw, AlertCircle } from "lucide-react";
import { updateSubmissionDoi } from "@/app/actions/publication-actions";

export default function PublicationIdentifiersPanel({ submission, journal, onUpdate }: { submission: any, journal?: any, onUpdate: () => void }) {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [doi, setDoi] = useState(submission.doi || "");

  const generateDoi = () => {
    if (!journal?.doiPrefix) {
        alert("Journal DOI prefix is not configured in Journal Settings.");
        return;
    }
    const initials = journal.initials || "js";
    const generated = `${journal.doiPrefix}/${initials}.${submission.id.slice(0, 8)}`;
    setDoi(generated);
  };

  const handleSave = async () => {
    if (!doi.trim()) return;
    setLoading(true);
    setSuccess(false);

    try {
        const result = await updateSubmissionDoi(submission.id, doi);
        if (result.success) {
            setSuccess(true);
            onUpdate();
            setTimeout(() => setSuccess(false), 3000);
        }
    } catch (err) {
        console.error(err);
        alert("Failed to save DOI.");
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl pb-10">
        <div className="bg-slate-50 border border-slate-200 p-6 rounded-lg space-y-4">
            <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-full bg-[#007ab2]/10 flex items-center justify-center">
                    <Fingerprint className="w-5 h-5 text-[#007ab2]" />
                </div>
                <div>
                    <h3 className="text-[14px] font-bold text-slate-800 tracking-tight">Digital Object Identifier (DOI)</h3>
                    <p className="text-[11px] text-slate-500 font-medium">Assign a unique, persistent identifier to this publication.</p>
                </div>
            </div>

            <div className="space-y-4">
                <div className="flex gap-2">
                    <div className="relative flex-1">
                        <input 
                            type="text" 
                            value={doi}
                            onChange={(e) => setDoi(e.target.value)}
                            className="ojs-input w-full pr-10 font-mono text-[13px]"
                            placeholder="e.g. 10.1234/sciforce.1a2b3c"
                        />
                        {doi && (
                            <div className="absolute right-3 top-3">
                                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                            </div>
                        )}
                    </div>
                    <button 
                        onClick={generateDoi}
                        className="bg-white border border-slate-200 px-4 py-2 text-[12px] font-bold text-slate-600 hover:bg-slate-50 rounded-md transition-all flex items-center gap-2 shadow-sm"
                    >
                        <RefreshCw className="w-3.5 h-3.5" />
                        Generate
                    </button>
                </div>

                {!journal?.doiPrefix && (
                    <div className="flex items-center gap-2 text-[11px] text-amber-600 font-bold bg-amber-50 p-3 rounded border border-amber-100 italic">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        Note: No DOI prefix found for this journal. You may need to enter it manually or configure it in Journal Settings.
                    </div>
                )}
            </div>
        </div>

        <div className="pt-6 border-t border-slate-200 flex justify-end items-center gap-3">
              {success && (
                <span className="text-emerald-600 text-[13px] font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4" />
                    DOI assigned successfully
                </span>
              )}
              <button 
                onClick={handleSave} 
                disabled={loading || !doi}
                className="ojs-btn ojs-btn-primary px-10 shadow-sm hover:shadow-md transition-all active:scale-95"
              >
                {loading ? 'Saving...' : 'Assign DOI'}
              </button>
         </div>
    </div>
  );
}
