import { getBackups, getAdminJobs, getStorageConfigs } from "@/app/actions/admin/system-actions";
import { Database, Activity, HardDrive, ShieldAlert } from "lucide-react";
import Link from "next/link";

export const metadata = {
  title: "System Dashboard | SciForce OJS",
  description: "Advanced infrastructure monitoring and control node.",
};

export default async function SuperAdminDashboard() {
  const [backups, jobs, configs] = await Promise.all([
    getBackups(),
    getAdminJobs(),
    getStorageConfigs()
  ]);

  const activeJobs = jobs.filter((j: any) => j.status === "RUNNING");
  const failedJobs = jobs.filter((j: any) => j.status === "FAILED");

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex items-center justify-between border-b border-slate-200 pb-6">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tighter">System Overview</h1>
          <p className="text-slate-500 text-sm font-medium mt-1">Status and metrics for the platform infrastructure</p>
        </div>
        <div className="flex gap-4">
            <div className="px-4 py-2 bg-blue-50 border border-blue-100 rounded-lg flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-blue-600"></div>
                <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest text-[9px]">Node Online</span>
            </div>
        </div>
      </div>

      {/* Primary Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatCard 
            title="Database Backups" 
            value={backups.length} 
            icon={<Database className="w-5 h-5" />} 
            color="blue"
            href="/superadmin/database"
        />
        <StatCard 
            title="Active Workers" 
            value={activeJobs.length} 
            icon={<Activity className="w-5 h-5" />} 
            color="indigo"
            href="/superadmin/jobs"
        />
        <StatCard 
            title="Failed Operations" 
            value={failedJobs.length} 
            icon={<ShieldAlert className="w-5 h-5" />} 
            color="rose"
            href="/superadmin/jobs"
        />
        <StatCard 
            title="Storage Nodes" 
            value={configs.length} 
            icon={<HardDrive className="w-5 h-5" />} 
            color="slate"
            href="/superadmin/storage/config"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Activity */}
        <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Recent Activity</h3>
                <Link href="/superadmin/jobs" className="text-[10px] font-bold text-blue-600 hover:underline uppercase tracking-widest">Process Monitor</Link>
            </div>
            
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                <table className="w-full text-left">
                    <thead>
                        <tr className="border-b border-slate-100 bg-slate-50/50">
                            <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">ID</th>
                            <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Operation</th>
                            <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</th>
                            <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Started</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {jobs.slice(0, 8).map((job: any) => (
                            <tr key={job.id} className="hover:bg-slate-50 transition-colors group text-sm font-medium">
                                <td className="px-6 py-4 text-xs font-mono text-slate-400 truncate max-w-[80px]">#{job.id.slice(-8)}</td>
                                <td className="px-6 py-4">
                                    <div className="text-slate-700">{job.type}</div>
                                    <div className="text-[10px] text-slate-400 truncate max-w-[200px] font-normal">{job.message || 'No output message'}</div>
                                </td>
                                <td className="px-6 py-4">
                                    <span className={`px-2 py-1 rounded text-[9px] font-black uppercase tracking-widest ${
                                        job.status === 'COMPLETED' ? 'bg-green-50 text-green-600' :
                                        job.status === 'FAILED' ? 'bg-rose-50 text-rose-600' :
                                        'bg-blue-50 text-blue-600'
                                    }`}>
                                        {job.status}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-xs font-medium text-slate-400 italic">
                                    {new Date(job.createdAt).toLocaleTimeString()}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>

        {/* Node Info */}
        <div className="space-y-4">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Resources</h3>
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-6 shadow-sm">
                <ResourceMetric label="CPU usage" percentage={24} color="blue" />
                <ResourceMetric label="RAM usage" percentage={68} color="blue" />
                <ResourceMetric label="Disk access" percentage={12} color="slate" />
                <ResourceMetric label="Bandwidth" percentage={45} color="blue" />
            </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon, color, href }: any) {
    const colors: any = {
        blue: "bg-blue-50 text-blue-600 border-blue-100 hover:bg-blue-100/50",
        indigo: "bg-indigo-50 text-indigo-600 border-indigo-100 hover:bg-indigo-100/50",
        rose: "bg-rose-50 text-rose-600 border-rose-100 hover:bg-rose-100/50",
        slate: "bg-slate-50 text-slate-600 border-slate-200 hover:border-slate-300"
    };

    return (
        <Link href={href} className={`p-6 border rounded-xl transition-all duration-300 group ${colors[color]}`}>
            <div className="flex items-center justify-between items-start mb-4">
                <div className="p-3 rounded-lg bg-white shadow-sm group-hover:scale-110 transition-transform">
                    {icon}
                </div>
                <div className="text-2xl font-black">{value}</div>
            </div>
            <div className="text-[10px] font-black uppercase tracking-[0.2em] opacity-80 leading-none">{title}</div>
        </Link>
    );
}

function ResourceMetric({ label, percentage, color }: any) {
    const colors: any = {
        emerald: "bg-emerald-500",
        blue: "bg-blue-500",
        amber: "bg-amber-500",
        indigo: "bg-indigo-500"
    };

    return (
        <div className="space-y-2">
            <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-slate-400">
                <span>{label}</span>
                <span>{percentage}%</span>
            </div>
            <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                <div 
                    className={`h-full ${colors[color]} transition-all duration-1000`} 
                    style={{ width: `${percentage}%` }}
                ></div>
            </div>
        </div>
    );
}
