"use client";

import { useState, useEffect } from "react";
import { Calendar } from "lucide-react";
import { getPublishedIssues, scheduleSubmission } from "@/app/actions/publication-actions";

interface Issue {
  id: string;
  title: string | null;
  volume: { number: number } | null;
  number: string | null;
  year: number | null;
  isPublished: boolean;
}

interface SchedulePublicationModalProps {
  submissionId: string;
  journalId: string;
  isOpen: boolean;
  onClose: () => void;
}

export default function SchedulePublicationModal({ submissionId, journalId, isOpen, onClose }: SchedulePublicationModalProps) {
  const [issues, setIssues] = useState<Issue[]>([]);
  const [selectedIssue, setSelectedIssue] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
        getPublishedIssues(journalId).then((data) => setIssues(data as Issue[]));
    }
  }, [isOpen, journalId]);

  const handleSchedule = async () => {
    if (!selectedIssue) return;
    setLoading(true);
    try {
        await scheduleSubmission(submissionId, selectedIssue);
        onClose();
    } catch (e) {
        console.error(e);
        alert("Failed to schedule.");
    } finally {
        setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-[1px]">
      <div className="bg-white border border-slate-300 shadow-2xl w-full max-w-md overflow-hidden flex flex-col">
        <div className="bg-[#f1f5f9] border-b border-slate-300 px-6 py-4 flex items-center justify-between">
           <h3 className="text-xs font-black uppercase tracking-widest text-slate-700">Schedule for Publication</h3>
           <button onClick={onClose} className="text-slate-400 hover:text-slate-600 font-bold">×</button>
        </div>

        <div className="p-8 space-y-6">
            <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Target Issue</label>
                <select 
                    className="ojs-input"
                    value={selectedIssue}
                    onChange={e => setSelectedIssue(e.target.value)}
                >
                    <option value="">-- Select Target --</option>
                    {issues.map(issue => (
                        <option key={issue.id} value={issue.id}>
                            {issue.title || `Vol ${issue.volume?.number} No ${issue.number} (${issue.year})`}
                            {issue.isPublished ? " (Published)" : " (Scheduled)"}
                        </option>
                    ))}
                </select>
                <p className="text-[10px] text-slate-400 italic">This submission will be assigned to the table of contents of the selected issue.</p>
            </div>
            
            <button 
                onClick={handleSchedule}
                disabled={!selectedIssue || loading}
                className="ojs-btn ojs-btn-primary w-full flex items-center justify-center gap-2"
            >
                {loading ? "Processing..." : <><Calendar className="w-3.5 h-3.5" /> Schedule Publication</>}
            </button>
        </div>
      </div>
    </div>
  );
}
