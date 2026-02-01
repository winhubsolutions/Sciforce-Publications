"use client";

import { useState } from "react";
import { runAiRecommendation } from "@/lib/actions/ai";
import { Sparkles, Loader2, CheckCircle2, AlertCircle, TrendingUp } from "lucide-react";

interface AiInsightsPanelProps {
  submissionId: string;
}

export default function AiInsightsPanel({ submissionId }: AiInsightsPanelProps) {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<{
    score: number;
    assessment: string;
    checks: { label: string; status: string }[];
    timestamp: string;
  } | null>(null);

  const handleRun = async () => {
    setLoading(true);
    try {
      const res = await runAiRecommendation(submissionId);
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
            <Sparkles className="w-3.5 h-3.5 text-[var(--ojs-primary)]" />
            <span>AI ASSISTANT</span>
        </div>
      </div>

      <div className="p-4 bg-white">
        {loading ? (
            <div className="flex items-center gap-3 py-1">
                <Loader2 className="w-3.5 h-3.5 text-[var(--ojs-primary)] animate-spin" />
                <span className="text-[10px] text-slate-500 font-black uppercase">Scanning Manuscript...</span>
            </div>
        ) : data ? (
            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <div>
                        <div className="text-2xl font-black text-slate-800">{data.score}%</div>
                        <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Quality Match</div>
                    </div>
                    <TrendingUp className="w-4 h-4 text-emerald-600" />
                </div>

                <div className="bg-slate-50 border border-slate-200 p-3 italic text-xs text-slate-600 leading-relaxed border-l-2 border-l-[var(--ojs-primary)] rounded-r-md">
                    &quot;{data.assessment}&quot;
                </div>

                <div className="space-y-2">
                    <h4 className="text-[9px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-1">Automated Checks</h4>
                    {data.checks.map((check) => (
                        <div key={check.label} className="flex items-center justify-between text-[11px] font-bold text-slate-700">
                            <span>{check.label}</span>
                            {check.status === "PASS" ? (
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                                <AlertCircle className="w-3.5 h-3.5 text-amber-500" />
                            )}
                        </div>
                    ))}
                </div>

                <button 
                    onClick={handleRun}
                    className="w-full ojs-btn ojs-btn-secondary"
                >
                    Run Re-Analysis
                </button>
            </div>
        ) : (
            <div className="space-y-3">
                <p className="text-[11px] text-slate-500 font-bold leading-tight">Run automated preliminary assessment for quality checks.</p>
                <button 
                    onClick={handleRun}
                    className="w-full ojs-btn ojs-btn-primary"
                >
                    Start AI Assessment
                </button>
            </div>
        )}
      </div>
    </div>
  );
}
