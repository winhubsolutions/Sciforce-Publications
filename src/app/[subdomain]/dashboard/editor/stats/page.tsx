import prisma from "@/lib/prisma";
import { getJournalBySubdomain } from "@/lib/journal";
import { notFound } from "next/navigation";
import { Users, FileText, CheckCircle, Clock, Activity, Zap } from "lucide-react";
import StatisticsManager from "@/components/dashboards/StatisticsManager";

export default async function StatsPage({ params }: { params: Promise<{ subdomain: string }> }) {
  const { subdomain } = await params;
  const journal = await getJournalBySubdomain(subdomain);

  if (!journal) notFound();

  // Basic aggregation
  const totalSubmissions = await prisma.submission.count({
    where: { journalId: journal.id }
  });

  const inReview = await prisma.submission.count({
    where: { 
      journalId: journal.id,
      status: 'IN_REVIEW'
    }
  });

  const published = await prisma.submission.count({
    where: { 
      journalId: journal.id,
      status: 'PUBLISHED'
    }
  });

  const declined = await prisma.submission.count({
    where: { 
      journalId: journal.id,
      status: 'REJECTED'
    }
  });

  // Calculate real submission trends for last 6 months
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
  sixMonthsAgo.setDate(1);
  
  const submissionsTrend = await prisma.submission.findMany({
    where: {
      journalId: journal.id,
      dateSubmitted: { gte: sixMonthsAgo }
    },
    select: { dateSubmitted: true }
  });

  const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const trendData = [];
  for (let i = 0; i < 6; i++) {
    const d = new Date();
    d.setMonth(d.getMonth() - (5 - i));
    const m = d.getMonth();
    const count = submissionsTrend.filter(s => s.dateSubmitted.getMonth() === m).length;
    trendData.push({ m: months[m], v: count });
  }

  const maxVal = Math.max(...trendData.map(d => d.v), 1);

  const stats = [
    { label: "Submissions", value: totalSubmissions, icon: FileText },
    { label: "In Review", value: inReview, icon: Activity },
    { label: "Published", value: published, icon: CheckCircle },
    { label: "Declined", value: declined, icon: Users },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-xl font-bold text-[#1a2b3c] tracking-tight">Editorial Activity</h1>
          <p className="text-[11px] text-[#007ab2] font-black uppercase tracking-widest mt-0.5">Statistical Overview</p>
        </div>
        <button className="ojs-btn ojs-btn-secondary flex items-center gap-2">
           <FileText className="w-4 h-4" /> Export Report
        </button>
      </div>

      {/* Industrial Scorecards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {stats.map(s => (
          <div key={s.label} className="ojs-box p-6 flex flex-col items-center justify-center text-center">
            <div className="text-3xl font-black text-slate-800 mb-1">{s.value}</div>
            <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
               <s.icon className="w-3 h-3 text-[#007ab2]" />
               {s.label}
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 ojs-box flex flex-col">
            <div className="ojs-box-header">Acceptance Rate</div>
            <div className="flex-1 flex items-center justify-center py-10">
                <div className="text-center">
                    <div className="text-5xl font-black text-[#1a2b3c]">
                        {totalSubmissions > 0 ? Math.round((published / totalSubmissions) * 100) : 0}%
                    </div>
                </div>
            </div>
            <div className="bg-slate-50 border-t border-slate-200 px-4 py-2 flex justify-between">
                <span className="text-[9px] font-black text-slate-400 uppercase">Benchmark</span>
                <span className="text-[9px] font-black text-slate-700 uppercase">32% Regional Avg</span>
            </div>
        </div>

        <div className="lg:col-span-2 ojs-box">
            <div className="ojs-box-header flex justify-between items-center">
                <span>Submission Trends</span>
                <span className="text-[9px] font-black text-slate-400 uppercase">6 Month Window</span>
            </div>
            <div className="p-8">
                <div className="h-40 flex items-end justify-between gap-6 px-4">
                    {trendData.map(d => (
                        <div key={d.m} className="flex-1 flex flex-col items-center gap-4">
                            <div className="w-full bg-slate-100 relative group min-h-[4px] h-full flex items-end">
                                <div 
                                    className="w-full bg-[#007ab2] transition-all duration-700" 
                                    style={{ height: `${(d.v / Math.max(maxVal, 5)) * 100}%` }}
                                />
                                <div className="absolute -top-6 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity text-[10px] font-black text-[#007ab2]">
                                    {d.v}
                                </div>
                            </div>
                            <span className="text-[9px] font-black text-slate-500">{d.m}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="ojs-box">
            <div className="ojs-box-header flex items-center gap-2">
               <Clock className="w-3.5 h-3.5" /> Days to First Decision
            </div>
            <div className="p-10 flex flex-col items-center">
                <div className="text-5xl font-black text-[#1a2b3c]">24</div>
                <div className="text-[10px] font-black text-emerald-600 uppercase tracking-widest mt-2 border border-emerald-100 bg-emerald-50 px-2 py-0.5">Below Threshold</div>
            </div>
        </div>

        <div className="ojs-box">
            <div className="ojs-box-header flex items-center gap-2">
               <Zap className="w-3.5 h-3.5" /> Average Time to Publish
            </div>
            <div className="p-10 flex flex-col items-center">
                <div className="text-5xl font-black text-[#1a2b3c]">42</div>
                <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-2">Days from Acceptance</div>
            </div>
        </div>
      </div>
      
      <div className="pt-8 border-t border-slate-200">
         <h2 className="text-lg font-bold text-[#1a2b3c] mb-4">Counter R5 / Usage Statistics</h2>
         <StatisticsManager journalId={journal.id} />
      </div>

    </div>
  );
}
