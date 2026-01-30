"use client";

import { useEffect, useState } from "react";
import { getSubmissionLogs } from "@/lib/actions/editorial";
import { History, User as UserIcon, Clock, Info } from "lucide-react";
import { format } from "date-fns";

interface LogEntry {
  id: string;
  action: string;
  details: string | null;
  createdAt: Date;
  user: {
    fullName: string;
    email: string;
  } | null;
}

export default function EditorialHistory({ submissionId }: { submissionId: string }) {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadLogs() {
      try {
        const data = await getSubmissionLogs(submissionId);
        setLogs(data as unknown as LogEntry[]);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    loadLogs();
  }, [submissionId]);

  if (loading) {
    return <div className="p-8 text-center text-slate-400 text-xs font-bold uppercase tracking-widest animate-pulse">Loading Audit Trail...</div>;
  }

  return (
    <div className="bg-white border border-slate-200 rounded-sm shadow-sm overflow-hidden">
      <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
        <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-slate-500" />
            <h3 className="text-[11px] font-bold text-slate-700 uppercase tracking-[0.1em]">Editorial History</h3>
        </div>
        <div className="text-[10px] text-slate-400 font-bold uppercase">{logs.length} Events</div>
      </div>

      <div className="divide-y divide-slate-100 max-h-[600px] overflow-y-auto">
        {logs.length === 0 ? (
            <div className="p-10 text-center text-slate-400 text-xs italic">
                No history recorded yet for this submission.
            </div>
        ) : (
            logs.map(log => (
                <div key={log.id} className="p-4 hover:bg-slate-50 transition-colors">
                    <div className="flex items-start gap-3">
                        <div className="p-2 bg-slate-100 rounded text-slate-500 mt-0.5">
                            <Info className="w-3.5 h-3.5" />
                        </div>
                        <div className="flex-1 space-y-1">
                            <div className="flex items-center justify-between">
                                <span className="text-[11px] font-black text-indigo-700 uppercase tracking-wider">{log.action.replace(/_/g, ' ')}</span>
                                <div className="flex items-center gap-1 text-[10px] text-slate-400 font-bold uppercase">
                                    <Clock className="w-3 h-3" />
                                    {format(new Date(log.createdAt), 'MMM d, p')}
                                </div>
                            </div>
                            <p className="text-sm text-slate-600 leading-relaxed">{log.details || "No additional details provided."}</p>
                            <div className="flex items-center gap-1.5 pt-1 text-[10px] text-slate-500 font-bold uppercase tracking-widest">
                                <UserIcon className="w-3 h-3" />
                                {log.user?.fullName || "System"}
                            </div>
                        </div>
                    </div>
                </div>
            ))
        )}
      </div>
    </div>
  );
}
