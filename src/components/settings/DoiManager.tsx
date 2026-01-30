"use client";
import { useState } from "react";
import { updateDoiPrefix } from "@/app/actions/doi-actions";
import { Fingerprint, Save, CheckCircle, Info } from "lucide-react";

interface DoiManagerProps {
  journalId: string;
  initialPrefix: string | null;
}

export default function DoiManager({ journalId, initialPrefix }: DoiManagerProps) {
  const [prefix, setPrefix] = useState(initialPrefix || "");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const handleSave = async () => {
    setLoading(true);
    try {
      await updateDoiPrefix(journalId, prefix);
      setMsg("DOI Configuration Synchronized.");
    } catch (err) {
      const error = err as Error;
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ojs-box bg-white overflow-hidden">
      <div className="ojs-box-header flex items-center gap-2">
        <Fingerprint className="w-3.5 h-3.5 text-[#007ab2]" />
        <span>DOI CONFIGURATION</span>
      </div>
      
      <div className="p-8 space-y-6 max-w-3xl">
        <div className="bg-slate-50 border border-slate-200 p-4 border-l-4 border-l-[#007ab2] flex gap-3">
            <Info className="w-4 h-4 text-[#007ab2] shrink-0 mt-0.5" />
            <div className="text-[11px] text-slate-600 font-bold leading-relaxed uppercase tracking-tight">
                Registration of persistent identifiers requires a valid prefix from a registration agency (DataCite/Crossref). Once set, all published content will auto-generate suffixes based on active patterns.
            </div>
        </div>

        <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Digital Object Identifier Prefix *</label>
            <div className="flex gap-2">
                <input 
                    type="text" 
                    placeholder="10.XXXXX"
                    className="ojs-input flex-1 font-mono tracking-widest"
                    value={prefix}
                    onChange={e => setPrefix(e.target.value)}
                />
                <button 
                    onClick={handleSave}
                    disabled={loading || !prefix}
                    className="ojs-btn ojs-btn-primary whitespace-nowrap px-6 h-[38px]"
                >
                    {loading ? "Saving..." : "Save Prefix"}
                </button>
            </div>
        </div>

        {msg && (
            <div className="flex items-center gap-2 text-emerald-700 font-black text-[10px] uppercase tracking-widest border border-emerald-100 bg-emerald-50 px-3 py-2">
                <CheckCircle className="w-3.5 h-3.5" /> {msg}
            </div>
        )}

        <div className="pt-8 border-t border-slate-100">
            <h3 className="text-[10px] font-black text-slate-800 uppercase tracking-widest mb-4">DOI SUFFIX GENERATION PATTERN</h3>
            <div className="p-4 bg-slate-50 border border-slate-200 text-xs text-slate-600 flex justify-between items-center group">
                <span className="font-black text-slate-400">ACTIVE PATTERN</span>
                <span className="font-mono bg-white px-3 py-1 border border-slate-200 font-bold text-[#007ab2] uppercase tracking-tighter">
                    {prefix || 'PREFIX'}/%j.%y.%i.%a
                </span>
            </div>
            <div className="mt-4 grid grid-cols-2 lg:grid-cols-4 gap-2">
                {[
                    { k: 'j', v: 'Journal' },
                    { k: 'y', v: 'Year' },
                    { k: 'i', v: 'Issue' },
                    { k: 'a', v: 'Article' }
                ].map(item => (
                    <div key={item.k} className="bg-white border border-slate-100 p-2 text-center">
                        <span className="text-[10px] font-black text-slate-400">%{item.k} = </span>
                        <span className="text-[10px] font-black text-slate-800 uppercase">{item.v}</span>
                    </div>
                ))}
            </div>
        </div>
      </div>
    </div>
  );
}
