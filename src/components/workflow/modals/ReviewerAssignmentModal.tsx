"use client";

import { useState, useEffect, useCallback } from "react";
import { X } from "lucide-react";
import { getPotentialReviewers, assignReviewer } from "@/app/actions/reviewer-actions";

interface Reviewer {
  id: string;
  fullName: string;
  email: string;
  affiliation: string | null;
  country: string | null;
}

interface ReviewerAssignmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  submissionId: string;
  journalId: string; // Needed to filter reviewers
  round?: number;
}

export default function ReviewerAssignmentModal({ isOpen, onClose, submissionId, journalId, round = 1 }: ReviewerAssignmentModalProps) {
  const [reviewers, setReviewers] = useState<Reviewer[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [assigning, setAssigning] = useState<string | null>(null);
  const [method, setMethod] = useState("DOUBLE_BLIND");

  const loadReviewers = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getPotentialReviewers(journalId);
      setReviewers(data);
    } catch (error) {
      console.error("Failed to load reviewers", error);
    } finally {
      setLoading(false);
    }
  }, [journalId]);

  useEffect(() => {
    if (isOpen) {
      loadReviewers();
    }
  }, [isOpen, loadReviewers]);

  const handleAssign = async (reviewerId: string) => {
    setAssigning(reviewerId);
    try {
      await assignReviewer(submissionId, reviewerId, method, "REVIEW", round);
      onClose();
    } catch (error) {
      console.error("Failed to assign", error);
    } finally {
      setAssigning(null);
    }
  };

  const filtered = reviewers.filter(r => 
    r.fullName.toLowerCase().includes(search.toLowerCase()) || 
    r.email.toLowerCase().includes(search.toLowerCase())
  );

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-[1px] flex items-center justify-center z-50 p-4">
      <div className="bg-white border border-[#ddd] shadow-2xl w-full max-w-2xl flex flex-col max-h-[90vh]">
        {/* Modal Header (OJS Style) */}
        <div className="bg-[#f1f1f1] border-b border-[#ddd] px-6 py-3 flex justify-between items-center">
           <h3 className="text-[12px] font-black uppercase tracking-wider text-[#333]">Assign Reviewer</h3>
           <button onClick={onClose} className="text-[#999] hover:text-[#333] transition-colors leading-none text-xl font-bold">
             &times;
           </button>
        </div>

        {/* Filter Bar (OJS Style) */}
        <div className="p-6 border-b border-[#eee] bg-[#fcfcfc] space-y-6">
          <div className="space-y-2">
             <label className="ojs-section-label mb-0">Search Reviewers</label>
             <input 
               type="text"
               placeholder="Search by name or email..."
               className="ojs-input"
               value={search}
               onChange={(e) => setSearch(e.target.value)}
             />
          </div>

          <div className="flex flex-wrap items-center gap-x-8 gap-y-2">
             <span className="text-[11px] font-black text-[#777] uppercase tracking-widest">Review Method:</span>
             <label className="flex items-center gap-2 cursor-pointer group">
                <input type="radio" checked={method === "DOUBLE_BLIND"} onChange={() => setMethod("DOUBLE_BLIND")} className="radio-ojs" />
                <span className="text-[13px] font-bold text-[#333] group-hover:text-[#007ab2]">Double Blind</span>
             </label>
             <label className="flex items-center gap-2 cursor-pointer group">
                <input type="radio" checked={method === "SINGLE_BLIND"} onChange={() => setMethod("SINGLE_BLIND")} className="radio-ojs" />
                <span className="text-[13px] font-bold text-[#333] group-hover:text-[#007ab2]">Single Blind</span>
             </label>
             <label className="flex items-center gap-2 cursor-pointer group">
                <input type="radio" checked={method === "OPEN"} onChange={() => setMethod("OPEN")} className="radio-ojs" />
                <span className="text-[13px] font-bold text-[#333] group-hover:text-[#007ab2]">Open</span>
             </label>
          </div>
        </div>

        {/* List (OJS Table) */}
        <div className="flex-1 overflow-y-auto min-h-[300px]">
          {loading ? (
             <div className="p-12 text-center text-[#999] text-[11px] font-black uppercase tracking-widest animate-pulse">Loading potential reviewers...</div>
          ) : (
            <table className="ojs-table">
               <thead>
                 <tr>
                   <th className="w-[50%]">Name / Email</th>
                   <th>Affiliation</th>
                   <th className="text-right">Action</th>
                 </tr>
               </thead>
               <tbody className="divide-y divide-[#eee]">
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={3} className="p-12 text-center text-[#999] text-[13px] italic">
                        No reviewers found matching &quot;{search}&quot;
                      </td>
                    </tr>
                  ) : (
                    filtered.map(reviewer => (
                      <tr key={reviewer.id} className="hover:bg-[#f8f8f8]">
                         <td className="px-4 py-3">
                            <div className="text-[13px] font-bold text-[#333]">{reviewer.fullName}</div>
                            <div className="text-[11px] text-[#999] font-medium">{reviewer.email}</div>
                         </td>
                         <td className="px-4 py-3 text-[13px] text-[#555]">
                            {reviewer.affiliation || "—"}
                         </td>
                         <td className="px-4 py-3 text-right">
                            <button
                              onClick={() => handleAssign(reviewer.id)}
                              disabled={assigning === reviewer.id}
                              className="ojs-btn-link"
                            >
                              {assigning === reviewer.id ? "Assigning..." : "Assign"}
                            </button>
                         </td>
                      </tr>
                    ))
                  )}
               </tbody>
            </table>
          )}
        </div>

        {/* Modal Footer (OJS Style) */}
        <div className="px-6 py-4 border-t border-[#ddd] bg-[#f8f8f8] flex justify-end gap-3">
           <button onClick={onClose} className="ojs-btn ojs-btn-secondary px-8">
              Cancel
           </button>
        </div>
      </div>
    </div>
  );
}
