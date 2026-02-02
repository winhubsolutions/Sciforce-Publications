"use client";

import { useState } from "react";
import { runAiRecommendation, generateLaySummary } from "@/lib/actions/ai";
import { Sparkles, Loader2, CheckCircle2, AlertCircle, TrendingUp, BookOpen, Quote } from "lucide-react";

interface AiInsightsPanelProps {
  submissionId: string;
}

export default function AiInsightsPanel({ submissionId }: AiInsightsPanelProps) {
  const [loading, setLoading] = useState(false);
  const [layLoading, setLayLoading] = useState(false);
  const [laySummary, setLaySummary] = useState<string | null>(null);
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

  const handleGenerateLaySummary = async () => {
    setLayLoading(true);
    try {
      const res = await generateLaySummary(submissionId);
      setLaySummary(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLayLoading(false);
    }
  };

  return (
    <div className="ojs-box bg-white overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-300">
      <div className="ojs-box-header flex items-center justify-between bg-slate-50 border-b border-slate-100">
        <div className="flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-[#007ab2] animate-pulse" />
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-700">AI Editorial Assistant</span>
        </div>
      </div>

      <div className="p-5 space-y-6">
        {loading ? (
            <div className="flex flex-col items-center justify-center py-8 gap-3">
                <Loader2 className="w-8 h-8 text-[#007ab2] animate-spin" />
                <span className="text-[10px] text-slate-500 font-black uppercase tracking-widest">Deep Scanning Manuscript...</span>
            </div>
        ) : data ? (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
                <div className="flex items-center justify-between">
                    <div className="flex items-baseline gap-2">
                        <div className="text-3xl font-black text-slate-800 tracking-tighter">{data.score}%</div>
                        <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Quality Match</div>
                    </div>
                    <div className="p-2 bg-emerald-50 rounded-lg">
                        <TrendingUp className="w-5 h-5 text-emerald-600" />
                    </div>
                </div>

                <div className="relative group">
                    <Quote className="absolute -top-2 -left-2 w-6 h-6 text-slate-100 -z-10 group-hover:text-blue-50 transition-colors" />
                    <div className="bg-white border border-slate-100 p-4 italic text-[13px] text-slate-600 leading-relaxed border-l-4 border-l-[#007ab2] rounded-r-xl shadow-sm">
                        {data.assessment}
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                    {data.checks.map((check) => (
                        <div key={check.label} className="flex items-center justify-between p-2.5 bg-slate-50/50 rounded-lg border border-slate-100 text-[11px] font-bold text-slate-700">
                            <span className="truncate mr-2">{check.label}</span>
                            {check.status === "PASS" ? (
                                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                            ) : (
                                <AlertCircle className="w-4 h-4 text-amber-500" />
                            )}
                        </div>
                    ))}
                </div>

                <div className="pt-4 border-t border-slate-100">
                    {laySummary ? (
                        <div className="bg-blue-50/50 border border-blue-100/50 rounded-xl p-4 animate-in zoom-in duration-300">
                            <h4 className="flex items-center gap-2 text-[10px] font-black text-blue-600 uppercase tracking-widest mb-2">
                                <BookOpen className="w-3.5 h-3.5" />
                                Lay Summary
                            </h4>
                            <p className="text-[12px] text-blue-900/80 leading-relaxed font-medium">
                                {laySummary}
                            </p>
                        </div>
                    ) : (
                        <button 
                            onClick={handleGenerateLaySummary}
                            disabled={layLoading}
                            className="w-full flex items-center justify-center gap-2 py-3 bg-white border-2 border-dashed border-slate-200 rounded-xl text-[11px] font-black text-slate-400 uppercase tracking-widest hover:border-[#007ab2] hover:text-[#007ab2] transition-all disabled:opacity-50"
                        >
                            {layLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                            Generate Lay Summary
                        </button>
                    )}
                </div>

                <button 
                    onClick={handleRun}
                    className="w-full text-[11px] font-black text-[#007ab2] uppercase tracking-[0.2em] py-2 hover:bg-blue-50 rounded-lg transition-colors border border-transparent hover:border-blue-100"
                >
                    Run Re-Analysis
                </button>
            </div>
        ) : (
            <div className="space-y-4 py-4">
                <div className="flex flex-col items-center text-center space-y-2">
                   <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center text-[#007ab2] mb-2">
                      <Sparkles className="w-6 h-6" />
                   </div>
                   <p className="text-[12px] text-slate-600 font-bold max-w-[200px]">Get automated preliminary assessment and quality checks.</p>
                </div>
                <button 
                    onClick={handleRun}
                    className="w-full bg-[#007ab2] text-white text-[11px] font-black uppercase tracking-[0.2em] py-4 rounded-xl shadow-lg shadow-blue-500/20 hover:scale-[1.02] active:scale-95 transition-all"
                >
                    Start AI Assessment
                </button>
            </div>
        )}
      </div>
    </div>
  );
}
