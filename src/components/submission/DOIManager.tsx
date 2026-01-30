"use client";

import { useState } from "react";
import { assignDOI, generateCrossrefXML } from "@/app/actions/doi-actions";
import { Download, Hash, CheckCircle, AlertCircle } from "lucide-react";

export default function DOIManager({ submissionId, currentDOI }: { submissionId: string, currentDOI?: string | null }) {
  const [doi, setDoi] = useState(currentDOI);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAssignDOI = async () => {
    setLoading(true);
    setError(null);
    try {
      const newDOI = await assignDOI(submissionId);
      setDoi(newDOI);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handleExportCrossref = async () => {
    try {
      const xml = await generateCrossrefXML([submissionId]);
      
      // Trigger download
      const blob = new Blob([xml], { type: 'text/xml' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `crossref-${submissionId}.xml`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (e) {
      alert("Export failed: " + (e as Error).message);
    }
  };

  return (
    <div className="ojs-box bg-white p-6 border border-slate-200">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wide flex items-center gap-2">
          <Hash className="w-4 h-4 text-[#007ab2]" /> DOI Management
        </h3>
      </div>

      {doi ? (
        <div className="space-y-4">
          <div className="p-4 bg-emerald-50 border-l-4 border-emerald-400 flex items-start gap-3">
            <CheckCircle className="w-5 h-5 text-emerald-600 mt-0.5" />
            <div className="flex-1">
              <p className="text-xs font-bold text-emerald-800 mb-1">DOI Assigned</p>
              <code className="text-sm font-mono text-emerald-900 bg-white px-2 py-1 rounded border border-emerald-200 inline-block">
                {doi}
              </code>
              <p className="text-xs text-emerald-700 mt-2">
                Resolves to: <a href={`https://doi.org/${doi}`} target="_blank" rel="noopener noreferrer" className="underline">https://doi.org/{doi}</a>
              </p>
            </div>
          </div>

          <div className="flex gap-2">
            <button 
              onClick={handleExportCrossref}
              className="ojs-btn ojs-btn-secondary flex items-center gap-2 text-xs"
            >
              <Download className="w-3.5 h-3.5" />
              Export Crossref XML
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-sm">
            <p className="text-xs text-slate-600 mb-3">
              No DOI assigned yet. Click below to auto-generate a DOI based on journal prefix and article metadata.
            </p>
            <button 
              onClick={handleAssignDOI}
              disabled={loading}
              className="ojs-btn ojs-btn-primary flex items-center gap-2 text-xs"
            >
              <Hash className="w-3.5 h-3.5" />
              {loading ? "Generating..." : "Assign DOI"}
            </button>
          </div>

          {error && (
            <div className="p-3 bg-red-50 border-l-4 border-red-400 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-red-600 mt-0.5" />
              <p className="text-xs text-red-800">{error}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
