"use client";

import { useState, useEffect } from "react";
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
      <div className="bg-white border border-[#ddd] shadow-2xl w-full max-w-lg overflow-hidden flex flex-col">
        {/* Modal Header */}
        <div className="bg-[#f1f1f1] border-b border-[#ddd] px-6 py-3 flex items-center justify-between">
           <h3 className="text-[12px] font-black uppercase tracking-wider text-[#333]">Schedule for Publication</h3>
           <button onClick={onClose} className="text-[#999] hover:text-[#333] text-xl font-bold leading-none">&times;</button>
        </div>

        {/* Modal Body */}
        <div className="p-8 space-y-6">
            <div className="space-y-4">
                <span className="ojs-section-label">Target Issue</span>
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
                <p className="text-[11px] text-[#999] font-bold italic uppercase tracking-tight">
                    This submission will be assigned to the table of contents of the selected issue.
                </p>
            </div>
        </div>

        {/* Modal Footer */}
        <div className="bg-[#f8f8f8] px-6 py-4 border-t border-[#ddd] flex justify-end gap-3">
            <button onClick={onClose} className="ojs-btn ojs-btn-secondary px-8">Cancel</button>
            <button 
                onClick={handleSchedule}
                disabled={!selectedIssue || loading}
                className="ojs-btn ojs-btn-primary px-10"
            >
                {loading ? "Processing..." : "Schedule Publication"}
            </button>
        </div>
      </div>
    </div>
  );
}
