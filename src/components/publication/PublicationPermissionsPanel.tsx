"use client";

import { useState } from "react";
import { Globe, CheckCircle2 } from "lucide-react";
import { updatePublicationMetadata } from "@/app/actions/publication-actions";

interface PermissionsData {
  id: string;
  copyrightHolder?: string | null;
  copyrightYear?: string | null;
  licenseUrl?: string | null;
}

export default function PublicationPermissionsPanel({ submission, onUpdate }: { submission: PermissionsData, onUpdate: () => void }) {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  
  const [copyrightHolder, setCopyrightHolder] = useState(submission.copyrightHolder || "");
  const [copyrightYear, setCopyrightYear] = useState(submission.copyrightYear || "");
  const [licenseUrl, setLicenseUrl] = useState(submission.licenseUrl || "");

  const handleSave = async () => {
    setLoading(true);
    setSuccess(false);
    
    try {
      const result = await updatePublicationMetadata(submission.id, {
        copyrightHolder,
        copyrightYear,
        licenseUrl
      });

      if (result.success) {
        setSuccess(true);
        onUpdate();
        setTimeout(() => setSuccess(false), 3000);
      }
    } catch (err) {
      console.error(err);
      alert("Failed to save permissions.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl">
        <div className="bg-slate-50 border border-slate-200 p-4 rounded-sm mb-6">
            <p className="text-sm text-slate-600">
                Permission and disclosure settings for this submission.
            </p>
        </div>

        <div className="space-y-6">
            {/* Copyright Holder */}
            <div className="space-y-2">
                <label className="block text-sm font-bold text-slate-700">Copyright Holder</label>
                <p className="text-[11px] text-slate-500">Copyright will be assigned automatically to authors when this is published.</p>
                <div className="flex gap-2">
                    <div className="pt-2">
                         <Globe className="w-4 h-4 text-pink-600" />
                    </div>
                    <input 
                        type="text" 
                        value={copyrightHolder}
                        onChange={(e) => setCopyrightHolder(e.target.value)}
                        className="ojs-input w-full md:w-1/2"
                    />
                </div>
            </div>

            {/* Copyright Year */}
            <div className="space-y-2">
                <label className="block text-sm font-bold text-slate-700">Copyright Year</label>
                <p className="text-[11px] text-slate-500">The copyright year will be set automatically when this is published in an issue.</p>
                <div className="flex gap-2">
                    <input 
                        type="text" 
                        value={copyrightYear}
                        onChange={(e) => setCopyrightYear(e.target.value)}
                        className="ojs-input w-full md:w-1/4"
                        placeholder={new Date().getFullYear().toString()}
                    />
                </div>
            </div>

            {/* License URL */}
            <div className="space-y-2">
                <label className="block text-sm font-bold text-slate-700">License URL</label>
                <p className="text-[11px] text-slate-500">The license will be set automatically when this is published.</p>
                <div className="flex gap-2">
                    <input 
                        type="text" 
                        value={licenseUrl}
                        onChange={(e) => setLicenseUrl(e.target.value)}
                        className="ojs-input w-full"
                    />
                </div>
            </div>

            {/* Save Actions */}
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
    </div>
  );
}
