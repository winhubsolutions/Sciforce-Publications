"use client";

import { useEffect, useState } from "react";
import { getSubmissionLogs } from "@/lib/actions/editorial";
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
    return (
      <div className="p-12 text-center text-[#999] text-[11px] font-black uppercase tracking-widest animate-pulse">
        Loading History Log...
      </div>
    );
  }

  return (
    <div className="ojs-box">
      <div className="ojs-box-header">
        <span>History / Activity Log</span>
        <span className="text-[10px] text-[#999] font-bold uppercase tracking-tight">
          {logs.length} Event{logs.length !== 1 ? 's' : ''}
        </span>
      </div>

      <div className="overflow-x-auto min-h-[300px]">
        <table className="ojs-table">
          <thead>
            <tr>
              <th className="w-[15%]">Date</th>
              <th className="w-[20%]">User</th>
              <th>Event / Description</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#eee]">
            {logs.length === 0 ? (
              <tr>
                <td colSpan={3} className="p-12 text-center text-[#999] text-[13px] italic">
                  No activity has been recorded for this submission yet.
                </td>
              </tr>
            ) : (
              logs.map((log) => (
                <tr key={log.id} className="hover:bg-[#f8f8f8] transition-colors">
                  <td className="px-4 py-3 align-top">
                    <div className="text-[12px] font-bold text-[#333]">
                      {format(new Date(log.createdAt), 'yyyy-MM-dd')}
                    </div>
                    <div className="text-[10px] text-[#999] font-bold uppercase tracking-tighter">
                      {format(new Date(log.createdAt), 'HH:mm')}
                    </div>
                  </td>
                  <td className="px-4 py-3 align-top">
                    <div className="text-[12px] font-bold text-[#333]">
                      {log.user?.fullName || "System"}
                    </div>
                  </td>
                  <td className="px-4 py-3 align-top">
                    <div className="text-[11px] font-black text-[#007ab2] uppercase tracking-wider mb-1">
                      {log.action.replace(/_/g, ' ')}
                    </div>
                    <div className="text-[13px] text-[#555] leading-relaxed">
                      {log.details || "None"}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
