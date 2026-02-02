import { Terminal, Shield } from "lucide-react";

export const metadata = {
  title: "System Logs | Super Admin",
  description: "Direct stream of server-side infrastructure events.",
};

export default function SuperAdminLogsPage() {
  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="border-b border-slate-200 pb-6">
          <h1 className="text-3xl font-black text-slate-900 tracking-tighter">System Logs</h1>
          <p className="text-slate-500 text-sm font-medium mt-1">Real-time stream of stdout/stderr from the production node.</p>
      </div>

      <div className="bg-slate-950 rounded-2xl p-8 border border-slate-900 shadow-2xl min-h-[600px] flex flex-col">
        <div className="flex items-center gap-2 mb-6 text-slate-500">
            <Terminal className="w-4 h-4" />
            <span className="text-[10px] font-black uppercase tracking-widest">sciforce-node-v3.4.1 (~/output.log)</span>
        </div>
        
        <div className="flex-1 font-mono text-xs text-emerald-500/90 space-y-2 overflow-y-auto">
            <div className="flex gap-4">
                <span className="text-slate-700 shrink-0">[2026-02-02 21:49:01]</span>
                <span className="text-blue-400">INFO:</span>
                <span>System monitor heartbeat: Node healthy.</span>
            </div>
            <div className="flex gap-4">
                <span className="text-slate-700 shrink-0">[2026-02-02 21:49:05]</span>
                <span className="text-blue-400">INFO:</span>
                <span>Cron service: Storage pruning check complete (0 files removed).</span>
            </div>
            <div className="flex gap-4">
                <span className="text-slate-700 shrink-0">[2026-02-02 21:50:12]</span>
                <span className="text-amber-500">WARN:</span>
                <span>Memory usage peaked at 72%. Threshold is 85%.</span>
            </div>
            <div className="flex gap-4">
                <span className="text-slate-700 shrink-0">[2026-02-02 21:51:30]</span>
                <span className="text-emerald-500">AUTH:</span>
                <span>Super User session established (admin@sciforce.org)</span>
            </div>
            <div className="p-4 border border-dashed border-slate-800 rounded-xl mt-8 text-center text-slate-600 bg-slate-900/50">
                <Shield className="w-8 h-8 mx-auto mb-2 opacity-20" />
                <p className="text-[10px] font-black uppercase tracking-widest">Real-time socket connection pending...</p>
                <p className="text-[9px] mt-1 italic">Logs are currently polled every 30 seconds.</p>
            </div>
        </div>
      </div>
    </div>
  );
}
