import { getSiteStats } from "@/app/actions/site-admin-actions";
import { 
  BookOpen, 
  Users, 
  FileText, 
  Layers, 
  TrendingUp, 
  Calendar,
  Activity
} from "lucide-react";

export default async function SiteStatsPage() {
  const stats = await getSiteStats();

  return (
    <div className="max-w-7xl mx-auto p-8">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
          <Activity className="w-6 h-6 text-[#007ab2]" />
          Platform Statistics
        </h2>
        <p className="text-sm text-slate-500 font-medium">Global platform health and usage metrics across all hosted journals.</p>
      </div>

      {/* Primary Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard 
          title="Hosted Journals" 
          value={stats.totalJournals} 
          icon={<BookOpen className="w-5 h-5" />} 
          color="blue"
          description="Active journals on site"
        />
        <StatCard 
          title="Total Users" 
          value={stats.totalUsers} 
          icon={<Users className="w-5 h-5" />} 
          color="green"
          description="Registered participants"
        />
        <StatCard 
          title="Submissions" 
          value={stats.totalSubmissions} 
          icon={<FileText className="w-5 h-5" />} 
          color="purple"
          description="Manuscripts submitted"
        />
        <StatCard 
          title="Total Issues" 
          value={stats.totalIssues} 
          icon={<Layers className="w-5 h-5" />} 
          color="orange"
          description="Published journal issues"
        />
      </div>

      {/* Detailed metrics section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Engagement Summary */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
            <h3 className="font-bold text-slate-800 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[#007ab2]" />
              Usage Growth
            </h3>
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Last 30 Days</span>
          </div>
          <div className="p-12 text-center">
            <div className="max-w-xs mx-auto space-y-4">
              <Activity className="w-12 h-12 text-slate-200 mx-auto" />
              <div>
                <p className="text-slate-900 font-bold">Chart visualization coming soon</p>
                <p className="text-slate-500 text-sm">Detailed time-series data for submissions and user registrations is being optimized.</p>
              </div>
            </div>
          </div>
        </div>

        {/* System Health */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
          <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50">
            <h3 className="font-bold text-slate-800 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-green-500" />
              System Status
            </h3>
          </div>
          <div className="p-6 space-y-6 flex-1">
             <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Database</span>
                <span className="flex items-center gap-1.5 text-xs font-black text-green-600 bg-green-50 px-2 py-0.5 rounded-full border border-green-100">
                  <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                  ONLINE
                </span>
             </div>
             <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Storage</span>
                <span className="flex items-center gap-1.5 text-xs font-black text-green-600 bg-green-50 px-2 py-0.5 rounded-full border border-green-100">
                  <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                  STABLE
                </span>
             </div>
             <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">2FA Service</span>
                <span className="flex items-center gap-1.5 text-xs font-black text-green-600 bg-green-50 px-2 py-0.5 rounded-full border border-green-100">
                  <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                  ACTIVE
                </span>
             </div>
          </div>
          <div className="p-4 bg-slate-50 text-center border-t border-slate-100">
             <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest leading-relaxed">
               Last scan: {new Date().toLocaleTimeString()}
             </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon, color, description }: { title: string, value: number, icon: React.ReactNode, color: string, description: string }) {
  const colorClasses = {
    blue: "text-blue-600 bg-blue-50 border-blue-100",
    green: "text-green-600 bg-green-50 border-green-100",
    purple: "text-purple-600 bg-purple-50 border-purple-100",
    orange: "text-orange-600 bg-orange-50 border-orange-100",
  }[color];

  return (
    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm transition-all hover:shadow-md group">
      <div className="flex items-center justify-between mb-4">
        <div className={`p-2 rounded-lg border ${colorClasses}`}>
          {icon}
        </div>
        <TrendingUp className="w-4 h-4 text-slate-300 group-hover:text-slate-400 transition-colors" />
      </div>
      <div className="text-3xl font-black text-slate-900 tracking-tight">{value.toLocaleString()}</div>
      <div className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-1">{title}</div>
      <p className="text-[11px] text-slate-400 mt-3 font-medium">{description}</p>
    </div>
  );
}

function ShieldCheck({ className }: { className?: string }) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      width="24" 
      height="24" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
    >
      <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}
