"use client";

import { useState, useEffect } from "react";
import { getMonthlyStats, getArticleStats } from "@/app/actions/stats-actions";
import { BarChart3, Download, FileText } from "lucide-react";

export default function StatisticsManager({ journalId }: { journalId: string }) {
  const [monthlyStats, setMonthlyStats] = useState<any[]>([]);
  const [articleStats, setArticleStats] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
        try {
            const [mStats, aStats] = await Promise.all([
                getMonthlyStats(journalId),
                getArticleStats(journalId)
            ]);
            setMonthlyStats(mStats);
            setArticleStats(aStats);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    }
    load();
  }, [journalId]);

  return (
    <div className="space-y-6">
        {/* Monthly Trend */}
        <div className="ojs-box p-6 bg-white border border-slate-200">
            <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wide mb-4 flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-[#007ab2]" /> Monthly Usage Trends (Views vs Downloads)
            </h3>
            <div className="h-64 flex items-end justify-between px-4 pb-4 border-b border-slate-200 gap-2">
                {monthlyStats.map((stat, i) => (
                    <div key={i} className="flex-1 flex flex-col items-center gap-2 group">
                        <div className="w-full flex gap-1 items-end justify-center h-full relative">
                            {/* Simple bars visualization */}
                             <div className="w-4 bg-sky-200 hover:bg-sky-300 transition-all rounded-t-sm" style={{ height: `${Math.max(5, stat.views * 2)}px` }} title={`${stat.views} Views`}></div>
                             <div className="w-4 bg-[#007ab2] hover:bg-[#005a8e] transition-all rounded-t-sm" style={{ height: `${Math.max(5, stat.downloads * 2)}px` }} title={`${stat.downloads} Downloads`}></div>
                        </div>
                        <span className="text-[10px] font-bold text-slate-500 uppercase">{stat.name}</span>
                    </div>
                ))}
            </div>
            <div className="flex justify-center gap-6 mt-4">
                <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-sky-200 rounded-sm"></div>
                    <span className="text-xs font-bold text-slate-600">Abstract Views</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-[#007ab2] rounded-sm"></div>
                    <span className="text-xs font-bold text-slate-600">File Downloads</span>
                </div>
            </div>
        </div>

        {/* Top Articles Table */}
        <div className="ojs-box bg-white overflow-hidden border border-slate-200">
             <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex justify-between items-center">
                <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wide flex items-center gap-2">
                    <FileText className="w-4 h-4 text-slate-500" /> Top 10 Articles
                </h3>
                <button className="text-[11px] font-black text-[#007ab2] uppercase hover:underline flex items-center gap-1">
                    <Download className="w-3 h-3" /> Export Report (CSV)
                </button>
             </div>
             <div>
                {articleStats.length === 0 ? (
                    <div className="p-8 text-center text-slate-400 text-xs italic">No data available yet.</div>
                ) : (
                    <table className="w-full text-left text-xs font-medium text-slate-700">
                        <thead className="bg-slate-50 border-b border-slate-100 text-[10px] uppercase font-black text-slate-500">
                            <tr>
                                <th className="px-6 py-3">Article Title</th>
                                <th className="px-6 py-3 text-right">Total Views</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {articleStats.map(article => (
                                <tr key={article.id} className="hover:bg-slate-50 transition-colors">
                                    <td className="px-6 py-3 font-bold">{article.title}</td>
                                    <td className="px-6 py-3 text-right font-mono text-slate-500">{article.views}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
             </div>
        </div>
    </div>
  );
}
