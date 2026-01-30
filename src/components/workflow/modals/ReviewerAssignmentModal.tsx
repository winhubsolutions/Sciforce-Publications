"use client";

import { useState, useEffect, useCallback } from "react";
import { X, Search } from "lucide-react";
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
}

export default function ReviewerAssignmentModal({ isOpen, onClose, submissionId, journalId }: ReviewerAssignmentModalProps) {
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
      await assignReviewer(submissionId, reviewerId, method);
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
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl flex flex-col max-h-[80vh]">
        {/* Header */}
        <div className="p-4 border-b border-slate-200 flex justify-between items-center bg-slate-50 rounded-t-lg">
           <h3 className="font-bold text-slate-800">Assign Reviewer</h3>
           <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
             <X className="w-5 h-5" />
           </button>
        </div>

        {/* Search & Method */}
        <div className="p-4 border-b border-slate-100 space-y-4">
          <div className="relative">
             <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
             <input 
               type="text"
               placeholder="Search by name or email..."
               className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-sm text-sm outline-none focus:border-[#007ab2]"
               value={search}
               onChange={(e) => setSearch(e.target.value)}
             />
          </div>

          <div className="flex items-center gap-6">
             <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Review Method:</span>
             <label className="flex items-center gap-2 cursor-pointer">
                <input type="radio" checked={method === "DOUBLE_BLIND"} onChange={() => setMethod("DOUBLE_BLIND")} className="w-3 h-3 accent-[#007ab2]" />
                <span className="text-xs font-bold text-slate-700">Double Blind</span>
             </label>
             <label className="flex items-center gap-2 cursor-pointer">
                <input type="radio" checked={method === "SINGLE_BLIND"} onChange={() => setMethod("SINGLE_BLIND")} className="w-3 h-3 accent-[#007ab2]" />
                <span className="text-xs font-bold text-slate-700">Single Blind</span>
             </label>
             <label className="flex items-center gap-2 cursor-pointer">
                <input type="radio" checked={method === "OPEN"} onChange={() => setMethod("OPEN")} className="w-3 h-3 accent-[#007ab2]" />
                <span className="text-xs font-bold text-slate-700">Open</span>
             </label>
          </div>
        </div>

        {/* List - Plain Table */}
        <div className="flex-1 overflow-y-auto p-0">
          {loading ? (
             <div className="p-8 text-center text-slate-500">Loading reviewers...</div>
          ) : (
            <table className="w-full text-left text-sm">
               <thead className="bg-slate-50 text-slate-500 font-medium sticky top-0">
                 <tr>
                   <th className="px-6 py-3">Name</th>
                   <th className="px-6 py-3">Affiliation</th>
                   <th className="px-6 py-3 text-right">Action</th>
                 </tr>
               </thead>
               <tbody className="divide-y divide-slate-100">
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={3} className="p-8 text-center text-slate-500">
                        No reviewers found matching &quot;{search}&quot;
                      </td>
                    </tr>
                  ) : (
                    filtered.map(reviewer => (
                      <tr key={reviewer.id} className="hover:bg-slate-50">
                         <td className="px-6 py-4">
                            <div className="font-medium text-slate-900">{reviewer.fullName}</div>
                            <div className="text-xs text-slate-500">{reviewer.email}</div>
                         </td>
                         <td className="px-6 py-4 text-slate-600">
                            {reviewer.affiliation || "—"}
                         </td>
                         <td className="px-6 py-4 text-right">
                            <button
                              onClick={() => handleAssign(reviewer.id)}
                              disabled={assigning === reviewer.id}
                              className="px-3 py-1 bg-indigo-50 text-indigo-700 rounded text-xs font-bold hover:bg-indigo-100 disabled:opacity-50"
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

        {/* Footer */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 rounded-b-lg flex justify-end">
           <button onClick={onClose} className="px-4 py-2 text-sm text-slate-600 font-medium hover:text-slate-800">
              Cancel
           </button>
        </div>
      </div>
    </div>
  );
}
