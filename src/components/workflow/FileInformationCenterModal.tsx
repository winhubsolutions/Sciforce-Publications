"use client";

import { useState, useEffect } from "react";
import { X, Calendar, User, FileText } from "lucide-react";
import { getFileHistory } from "@/app/actions/upload-actions";
import { format } from "date-fns";

interface FileInformationCenterModalProps {
  submissionId: string;
  file: {
    id: string;
    originalName: string | null;
  };
  onClose: () => void;
}

interface HistoryEvent {
  date: Date;
  user: string;
  event: string;
}

export default function FileInformationCenterModal({ submissionId, file, onClose }: FileInformationCenterModalProps) {
  const [activeTab, setActiveTab] = useState<"history" | "notes">("history");
  const [history, setHistory] = useState<HistoryEvent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadHistory = async () => {
      try {
        const logs = await getFileHistory(submissionId, file.originalName || "");
        setHistory(logs);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };

    if (activeTab === "history" && file.originalName) {
      loadHistory();
    }
  }, [activeTab, file.originalName, submissionId]);

  return (
    <div className="fixed inset-0 bg-slate-900/50 z-[100] flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-4xl h-[600px] flex flex-col border border-[#cbd5e1] shadow-2xl rounded-sm">
        {/* Header */}
        <div className="flex justify-between items-center px-6 py-4 border-b border-[#cbd5e1]">
          <h2 className="text-lg font-bold text-slate-800">
             Information Center: <span className="text-[#007ab2]">{file.originalName}</span>
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-red-600 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-[#cbd5e1]">
          <button 
             onClick={() => setActiveTab("history")}
             className={`px-6 py-3 text-sm font-bold uppercase tracking-wider border-b-2 transition-colors ${activeTab === "history" ? "border-[#007ab2] text-[#007ab2]" : "border-transparent text-slate-600 hover:bg-slate-50"}`}
          >
             History
          </button>
          <button 
             onClick={() => setActiveTab("notes")}
             className={`px-6 py-3 text-sm font-bold uppercase tracking-wider border-b-2 transition-colors ${activeTab === "notes" ? "border-[#007ab2] text-[#007ab2]" : "border-transparent text-slate-600 hover:bg-slate-50"}`}
          >
             Notes
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 bg-[#fcfcfc]">
           {activeTab === "history" && (
             <div className="space-y-4">
                <div className="flex justify-between items-center">
                    <h3 className="text-sm font-bold text-slate-700">File History</h3>
                </div>

                {loading ? (
                    <div className="text-sm text-slate-500 italic">Loading history...</div>
                ) : history.length === 0 ? (
                    <div className="text-sm text-slate-500 italic">No history found for this file.</div>
                ) : (
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-slate-200">
                                <th className="py-2 text-xs font-bold text-slate-500 uppercase tracking-wider w-32">Date</th>
                                <th className="py-2 text-xs font-bold text-slate-500 uppercase tracking-wider w-40">User</th>
                                <th className="py-2 text-xs font-bold text-slate-500 uppercase tracking-wider">Event</th>
                            </tr>
                        </thead>
                        <tbody>
                            {history.map((log, idx) => (
                                <tr key={idx} className="border-b border-slate-100 hover:bg-slate-50 group">
                                    <td className="py-3 text-sm text-slate-700 align-top">
                                        <div className="flex items-center gap-2">
                                            <Calendar className="w-3 h-3 text-slate-400 opacity-0 group-hover:opacity-100" />
                                            {format(new Date(log.date), "yyyy-MM-dd")}
                                        </div>
                                    </td>
                                    <td className="py-3 text-sm text-slate-700 align-top">
                                        <div className="flex items-center gap-2">
                                            <User className="w-3 h-3 text-slate-400 opacity-0 group-hover:opacity-100" />
                                            {log.user}
                                        </div>
                                    </td>
                                    <td className="py-3 text-sm text-slate-600 align-top">
                                        {/* Simple formatting for details */}
                                        <div className="flex gap-2">
                                             <FileText className="w-3 h-3 text-slate-400 mt-1 flex-shrink-0" />
                                             <span>{log.event}</span>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
             </div>
           )}

           {activeTab === "notes" && (
                <div className="flex flex-col items-center justify-center h-full text-slate-400 space-y-4">
                    <FileText className="w-12 h-12 opacity-20" />
                    <p className="italic">Notes functionality coming soon.</p>
                </div>
           )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-[#cbd5e1] bg-[#f8f9fa] flex justify-end">
          <button
            onClick={onClose}
            className="ojs-btn ojs-btn-secondary"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
