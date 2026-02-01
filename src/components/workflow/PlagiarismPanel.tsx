"use client";

import { useState } from "react";
import { runPlagiarismCheck } from "@/lib/actions/ai";
import { ShieldCheck, Loader2, ExternalLink, AlertTriangle } from "lucide-react";

interface PlagiarismPanelProps {
  submissionId: string;
}

export default function PlagiarismPanel({ submissionId }: PlagiarismPanelProps) {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<{
    similarityScore: number;
    sources: { title: string; similarity: string }[];
    status: string;
    timestamp: string;
  } | null>(null);

  const handleCheck = async () => {
    setLoading(true);
    try {
      const res = await runPlagiarismCheck(submissionId);
      setData(res);
    } catch (err) {
      const error = err as Error;
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ojs-box bg-white overflow-hidden">
      <div className="ojs-box-header flex items-center justify-between">
        <div className="flex items-center gap-2">
            <ShieldCheck className="w-3.5 h-3.5 text-[var(--ojs-primary)]" />
            <span>INTEGRITY REPORT</span>
        </div>
      </div>

      <div className="p-4 bg-white">
        {loading ? (
            <div className="flex items-center gap-3 py-1">
                <Loader2 className="w-3.5 h-3.5 text-[var(--ojs-primary)] animate-spin" />
                <span className="text-[10px] text-slate-500 font-black uppercase">Indexing databases...</span>
            </div>
        ) : data ? (
            <div className="space-y-4">
                <div className="flex items-end gap-2">
                    <span className={`text-2xl font-black ${data.similarityScore < 10 ? 'text-emerald-700' : 'text-amber-700'}`}>
                        {data.similarityScore}%
                    </span>
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Similarity Index</span>
                </div>

                <div className="space-y-1">
                    <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-1 mb-2">Primary Matches</div>
                    <table className="w-full text-left text-[11px] font-bold border-collapse">
                       <tbody>
                        {data.sources.map(src => (
                            <tr key={src.title} className="border-b border-slate-100 last:border-0 hover:bg-slate-50 transition-colors">
                                <td className="py-2.5 text-slate-700 truncate max-w-[120px]">{src.title}</td>
                                <td className="py-2.5 text-right text-[var(--ojs-primary)] font-bold">{src.similarity}</td>
                            </tr>
                        ))}
                       </tbody>
                    </table>
                </div>

                <div className="flex justify-between items-center text-[10px] font-black uppercase pt-3 border-t border-slate-100 mt-2">
                    <span className="text-slate-400">Status: <span className="text-emerald-600">PASSED</span></span>
                    <button className="text-[var(--ojs-primary)] flex items-center gap-1 hover:underline">
                        FULL REPORT <ExternalLink className="w-2.5 h-2.5" />
                    </button>
                </div>
            </div>
        ) : (
            <div className="text-center py-2">
                <button 
                    onClick={handleCheck}
                    className="text-[10px] font-black text-slate-500 uppercase flex items-center gap-2 mx-auto hover:text-[var(--ojs-primary)] transition-colors"
                >
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-500" /> Verify Authenticity
                </button>
            </div>
        )}
      </div>
    </div>
  );
}
