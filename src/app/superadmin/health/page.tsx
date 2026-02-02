import { Activity, ShieldCheck, Zap, Cpu, HardDrive } from "lucide-react";

export const metadata = {
  title: "Node Health | Super Admin",
  description: "Advanced infrastructure diagnostics and hardware metrics.",
};

export default function SuperAdminHealthPage() {
  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="border-b border-slate-200 pb-6">
          <h1 className="text-3xl font-black text-slate-900 tracking-tighter">Node Health</h1>
          <p className="text-slate-500 text-sm font-medium mt-1">Direct hardware diagnostics and uptime metrics for the current cluster.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <HealthCard 
            title="Cluster Status" 
            status="Operational" 
            icon={<ShieldCheck className="w-6 h-6" />}
            color="emerald"
        />
        <HealthCard 
            title="Network Latency" 
            status="24ms (A+)" 
            icon={<Zap className="w-6 h-6" />}
            color="blue"
        />
        <HealthCard 
            title="System Uptime" 
            status="12d 4h 31m" 
            icon={<Activity className="w-6 h-6" />}
            color="indigo"
        />
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
          <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-800">Resource Saturation</h3>
              <div className="px-3 py-1 bg-slate-100 rounded-full text-[10px] font-black text-slate-500 uppercase tracking-widest">Live Polling</div>
          </div>
          <div className="p-8 space-y-10">
              <MetricRow icon={<Cpu className="w-5 h-5" />} label="Processors" value="12% Load" percentage={12} color="emerald" info="8 Cores / 16 Threads" />
              <MetricRow icon={<Activity className="w-5 h-5" />} label="Memory Pool" value="4.2GB / 16GB" percentage={32} color="blue" info="LPDDR5 @ 6400MT/s" />
              <MetricRow icon={<HardDrive className="w-5 h-5" />} label="NVMe Storage" value="142GB / 512GB" percentage={28} color="indigo" info="Direct-attached SSD" />
          </div>
      </div>
    </div>
  );
}

interface HealthCardProps {
  title: string;
  status: string;
  icon: React.ReactNode;
  color: 'emerald' | 'blue' | 'indigo';
}

function HealthCard({ title, status, icon, color }: HealthCardProps) {
    const bgColors: Record<string, string> = {
        emerald: "bg-emerald-50 border-emerald-100 text-emerald-600",
        blue: "bg-blue-50 border-blue-100 text-blue-600",
        indigo: "bg-indigo-50 border-indigo-100 text-indigo-600"
    };

    return (
        <div className={`p-8 rounded-2xl border ${bgColors[color]} shadow-sm group`}>
            <div className="flex items-center gap-4 mb-4">
                <div className="p-3 bg-white rounded-xl shadow-sm group-hover:scale-110 transition-transform">
                    {icon}
                </div>
                <div>
                    <h3 className="text-xs font-black uppercase tracking-[0.2em] opacity-80">{title}</h3>
                    <p className="text-2xl font-black mt-1">{status}</p>
                </div>
            </div>
        </div>
    );
}

interface MetricRowProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  percentage: number;
  color: 'emerald' | 'blue' | 'indigo';
  info: string;
}

function MetricRow({ icon, label, value, percentage, color, info }: MetricRowProps) {
    const fillColors: Record<string, string> = {
        emerald: "bg-emerald-500",
        blue: "bg-blue-500",
        indigo: "bg-indigo-500"
    };

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <div className="p-2 bg-slate-50 border border-slate-100 rounded-lg text-slate-400">
                        {icon}
                    </div>
                    <div>
                        <h4 className="font-bold text-slate-800 text-sm leading-none">{label}</h4>
                        <p className="text-[10px] text-slate-400 font-medium mt-1">{info}</p>
                    </div>
                </div>
                <div className="text-right">
                    <div className="text-sm font-black text-slate-700">{value}</div>
                    <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">{percentage}% Utilization</div>
                </div>
            </div>
            <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                <div 
                    className={`h-full ${fillColors[color]} transition-all duration-1000 shadow-[0_0_10px_rgba(0,0,0,0.1)]`} 
                    style={{ width: `${percentage}%` }}
                ></div>
            </div>
        </div>
    );
}
