
"use client";

import { useState, useEffect } from "react";
import { getMonthlyStats, getArticleStats, getGeoStats } from "@/app/actions/stats-actions";
import { 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell,
  LineChart,
  Line,
  AreaChart,
  Area
} from "recharts";
import { BarChart3, Download, FileText, Globe, TrendingUp, PieChart as PieChartIcon } from "lucide-react";

const COLORS = ['#007ab2', '#00b2a9', '#004c70', '#56c1ff', '#1a2b3c', '#708090'];

interface MonthlyStat {
  name: string;
  views: number;
  downloads: number;
}

interface ArticleStat {
  id: string | null;
  title: string;
  views: number;
}

interface GeoStat {
  country: string | null;
  count: number;
}

export default function StatisticsManager({ journalId }: { journalId: string }) {
  const [monthlyStats, setMonthlyStats] = useState<MonthlyStat[]>([]);
  const [articleStats, setArticleStats] = useState<ArticleStat[]>([]);
  const [geoStats, setGeoStats] = useState<GeoStat[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
        try {
            const [mStats, aStats, gStats] = await Promise.all([
                getMonthlyStats(journalId),
                getArticleStats(journalId),
                getGeoStats(journalId)
            ]);
            setMonthlyStats(mStats);
            setArticleStats(aStats);
            setGeoStats(gStats);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    }
    load();
  }, [journalId]);

  if (loading) {
    return (
        <div className="flex items-center justify-center p-20">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#007ab2]"></div>
        </div>
    );
  }

  return (
    <div className="space-y-8 pb-10">
        
        {/* Top Section: Monthly trends with Area Chart */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="ojs-box p-6 bg-white border border-slate-200">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wide flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-[#007ab2]" /> Usage Volume
                    </h3>
                    <span className="text-[10px] font-black text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-sm">+12% vs Prev Month</span>
                </div>
                
                <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={monthlyStats} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                            <defs>
                                <linearGradient id="colorViews" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#007ab2" stopOpacity={0.1}/>
                                    <stop offset="95%" stopColor="#007ab2" stopOpacity={0}/>
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                            <XAxis 
                                dataKey="name" 
                                axisLine={false} 
                                tickLine={false} 
                                tick={{ fontSize: 10, fontWeight: 700, fill: '#64748b' }}
                            />
                            <YAxis 
                                axisLine={false} 
                                tickLine={false} 
                                tick={{ fontSize: 10, fontWeight: 700, fill: '#64748b' }}
                            />
                            <Tooltip 
                                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                                itemStyle={{ fontSize: '12px', fontWeight: 'bold' }}
                            />
                            <Area type="monotone" dataKey="views" name="Views" stroke="#007ab2" strokeWidth={3} fillOpacity={1} fill="url(#colorViews)" />
                            <Area type="monotone" dataKey="downloads" name="Downloads" stroke="#00b2a9" strokeWidth={3} fillOpacity={0} />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Geographic Pie Chart */}
            <div className="ojs-box p-6 bg-white border border-slate-200">
                <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wide mb-6 flex items-center gap-2">
                    <Globe className="w-4 h-4 text-[#007ab2]" /> Global Readership
                </h3>
                <div className="h-64 w-full flex flex-col md:flex-row items-center border-t border-slate-50 pt-4">
                    <div className="w-full md:w-1/2 h-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={geoStats}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={50}
                                    outerRadius={80}
                                    paddingAngle={5}
                                    dataKey="count"
                                    nameKey="country"
                                >
                                    {geoStats.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                    <div className="w-full md:w-1/2 space-y-3 px-4">
                        {geoStats.slice(0, 5).map((stat, i) => (
                            <div key={stat.country} className="flex justify-between items-center">
                                <div className="flex items-center gap-2">
                                    <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }}></div>
                                    <span className="text-[11px] font-bold text-slate-700">{stat.country}</span>
                                </div>
                                <span className="text-[11px] font-mono text-slate-500">{stat.count}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>

        {/* Bottom Section: Top Articles and Comparison */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Top 10 Articles List */}
            <div className="lg:col-span-2 ojs-box bg-white overflow-hidden border border-slate-200">
                <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex justify-between items-center">
                    <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wide flex items-center gap-2">
                        <FileText className="w-4 h-4 text-[#007ab2]" /> Most Read Publications
                    </h3>
                    <button className="text-[11px] font-black text-[#007ab2] uppercase hover:underline flex items-center gap-1">
                        <Download className="w-3 h-3" /> Export (CSV)
                    </button>
                </div>
                <div className="p-0">
                    <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 border-b border-slate-100 text-[10px] uppercase font-black text-slate-400">
                            <tr>
                                <th className="px-6 py-4">Article</th>
                                <th className="px-6 py-4 text-right">Activity</th>
                                <th className="px-6 py-4 text-right w-32">Popularity</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {articleStats.map((article) => (
                                <tr key={article.id || article.title} className="hover:bg-slate-50/80 transition-colors group">
                                    <td className="px-6 py-4">
                                        <div className="font-bold text-slate-800 line-clamp-1 group-hover:text-[#007ab2] transition-colors">{article.title}</div>
                                        <div className="text-[10px] text-slate-400 font-medium">Article ID: {article.id?.slice(-8).toUpperCase() || 'N/A'}</div>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="font-bold text-slate-700">{article.views.toLocaleString()}</div>
                                        <div className="text-[10px] text-slate-400 uppercase font-black">Views</div>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                                            <div 
                                                className="h-full bg-[#007ab2] rounded-full" 
                                                style={{ width: `${(article.views / articleStats[0].views) * 100}%` }}
                                            />
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Distribution Summary */}
            <div className="lg:col-span-1 space-y-6">
                <div className="ojs-box p-6 bg-[#1a2b3c] text-white">
                    <h3 className="text-xs font-black uppercase tracking-widest text-[#007ab2] mb-6 flex items-center gap-2">
                        <BarChart3 className="w-4 h-4" /> Usage Ratio
                    </h3>
                    <div className="flex items-center justify-center h-40">
                         <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={monthlyStats}>
                                <Tooltip />
                                <Line type="stepAfter" dataKey="views" stroke="#007ab2" strokeWidth={4} dot={false} />
                                <Line type="stepAfter" dataKey="downloads" stroke="#00b2a9" strokeWidth={4} dot={false} />
                            </LineChart>
                         </ResponsiveContainer>
                    </div>
                    <div className="mt-6 flex justify-between border-t border-white/10 pt-4">
                        <div>
                            <div className="text-2xl font-black">2.4x</div>
                            <div className="text-[10px] font-black text-slate-500 uppercase tracking-tighter">View-to-Download</div>
                        </div>
                        <div className="text-right">
                            <div className="text-2xl font-black text-emerald-400">High</div>
                            <div className="text-[10px] font-black text-slate-500 uppercase tracking-tighter">Impact Score</div>
                        </div>
                    </div>
                </div>

                <div className="ojs-box p-6 bg-white border border-slate-200">
                    <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-4 flex items-center gap-2">
                        <PieChartIcon className="w-4 h-4 text-[#007ab2]" /> Content Indexing
                    </h3>
                    <div className="space-y-4">
                        {[
                            { label: 'PDF Galley', value: 85, color: '#007ab2' },
                            { label: 'HTML Version', value: 12, color: '#00b2a9' },
                            { label: 'Other', value: 3, color: '#1a2b3c' }
                        ].map(item => (
                            <div key={item.label} className="space-y-1">
                                <div className="flex justify-between text-[11px] font-bold">
                                    <span>{item.label}</span>
                                    <span>{item.value}%</span>
                                </div>
                                <div className="w-full bg-slate-100 h-1 rounded-full overflow-hidden">
                                    <div className="h-full" style={{ width: `${item.value}%`, backgroundColor: item.color }} />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

        </div>
    </div>
  );
}
