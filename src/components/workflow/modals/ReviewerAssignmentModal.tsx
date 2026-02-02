"use client";

import { useState, useEffect, useCallback } from "react";
import { Sparkles, Loader2, Target } from "lucide-react";
import { getPotentialReviewers, assignReviewer } from "@/app/actions/reviewer-actions";
import { getReviewForms } from "@/app/actions/review-form-actions";
import { getAiReviewerSuggestions } from "@/lib/actions/ai";

interface Reviewer {
  id: string;
  fullName: string;
  email: string;
  affiliation: string | null;
  country: string | null;
}

interface AiSuggestion {
  id: string;
  fullName: string;
  affiliation: string | null;
  matchScore: number;
  reason: string;
}

interface ReviewerAssignmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  submissionId: string;
  journalId: string;
  round?: number;
}

export default function ReviewerAssignmentModal({ isOpen, onClose, submissionId, journalId, round = 1 }: ReviewerAssignmentModalProps) {
  const [reviewers, setReviewers] = useState<Reviewer[]>([]);
  const [aiSuggestions, setAiSuggestions] = useState<AiSuggestion[]>([]);
  const [forms, setForms] = useState<any[]>([]);
  const [selectedFormId, setSelectedFormId] = useState<string>("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [assigning, setAssigning] = useState<string | null>(null);
  const [method, setMethod] = useState("DOUBLE_BLIND");

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [pool, suggestions, formList] = await Promise.all([
        getPotentialReviewers(journalId),
        getAiReviewerSuggestions(submissionId),
        getReviewForms(journalId)
      ]);
      setReviewers(pool);
      setAiSuggestions(suggestions);
      setForms(formList);
      if (formList.length > 0) setSelectedFormId(formList[0].id);
    } catch (error) {
      console.error("Failed to load data", error);
    } finally {
      setLoading(false);
    }
  }, [journalId, submissionId]);

  useEffect(() => {
    if (isOpen) {
      loadData();
    }
  }, [isOpen, loadData]);

  const handleAssign = async (reviewerId: string) => {
    setAssigning(reviewerId);
    try {
      await assignReviewer(submissionId, reviewerId, method, "REVIEW", round, selectedFormId || undefined);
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
      <div className="bg-white border border-[#ddd] shadow-2xl w-full max-w-2xl flex flex-col max-h-[90vh] rounded-md overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Modal Header */}
        <div className="bg-slate-50 border-b border-[#ddd] px-6 py-4 flex justify-between items-center">
           <div className="flex items-center gap-2">
              <Target className="w-4 h-4 text-[#007ab2]" />
              <h3 className="text-[12px] font-black uppercase tracking-wider text-[#333]">Assign Reviewer</h3>
           </div>
           <button onClick={onClose} className="text-[#999] hover:text-[#333] transition-colors leading-none text-xl font-bold">
             &times;
           </button>
        </div>

        {/* Filter Bar */}
        <div className="p-6 border-b border-[#eee] bg-[#fcfcfc] space-y-4">
          <div className="space-y-2">
             <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Keyword Search</label>
             <input 
               type="text"
               placeholder="Filter potential reviewers..."
               className="ojs-input"
               value={search}
               onChange={(e) => setSearch(e.target.value)}
             />
          </div>

          <div className="flex flex-wrap items-center gap-x-8 gap-y-4 pt-2 border-t border-slate-100">
             <div className="flex items-center gap-2">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">Review Method:</span>
                <div className="flex items-center gap-4">
                   <label className="flex items-center gap-1.5 cursor-pointer group">
                      <input type="radio" checked={method === "DOUBLE_BLIND"} onChange={() => setMethod("DOUBLE_BLIND")} className="radio-ojs" />
                      <span className="text-[11px] font-bold text-[#333] group-hover:text-[#007ab2]">Double Blind</span>
                   </label>
                   <label className="flex items-center gap-1.5 cursor-pointer group">
                      <input type="radio" checked={method === "SINGLE_BLIND"} onChange={() => setMethod("SINGLE_BLIND")} className="radio-ojs" />
                      <span className="text-[11px] font-bold text-[#333] group-hover:text-[#007ab2]">Single Blind</span>
                   </label>
                </div>
             </div>

             <div className="flex items-center gap-3">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">Review Form:</span>
                <select 
                    value={selectedFormId} 
                    onChange={e => setSelectedFormId(e.target.value)}
                    className="ojs-input py-1 text-[11px] font-bold min-w-[200px]"
                >
                    <option value="">Standard Review (Free Text)</option>
                    {forms.map(f => (
                        <option key={f.id} value={f.id}>{f.title}</option>
                    ))}
                </select>
             </div>
          </div>
        </div>

        {/* AI Recommendations */}
        {!search && aiSuggestions.length > 0 && (
          <div className="bg-blue-50/30 border-b border-blue-100 p-4">
             <div className="flex items-center gap-2 mb-3">
                <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest">Recommended by Sciforce AI</span>
             </div>
             <div className="grid grid-cols-1 gap-2">
                {aiSuggestions.map(s => (
                  <div key={s.id} className="bg-white border border-blue-100 p-3 rounded-lg flex items-center justify-between shadow-sm animate-in fade-in slide-in-from-top-1">
                     <div className="flex-1">
                        <div className="flex items-center gap-2">
                           <span className="text-sm font-bold text-slate-800">{s.fullName}</span>
                           <span className="px-1.5 py-0.5 bg-emerald-100 text-emerald-700 text-[9px] font-black rounded uppercase">{s.matchScore}% Match</span>
                        </div>
                        <div className="text-[11px] text-slate-500 font-medium italic mt-0.5">{s.reason}</div>
                     </div>
                     <button
                        onClick={() => handleAssign(s.id)}
                        disabled={assigning === s.id}
                        className="px-4 py-1.5 bg-[#007ab2] text-white text-[10px] font-black uppercase tracking-widest rounded hover:bg-[#005d88] transition-colors disabled:opacity-50"
                     >
                        {assigning === s.id ? "..." : "Assign"}
                     </button>
                  </div>
                ))}
             </div>
          </div>
        )}

        {/* All Reviewers List */}
        <div className="flex-1 overflow-y-auto min-h-[300px]">
          <div className="px-6 py-3 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
             <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">All Available Reviewers</span>
             {loading && <Loader2 className="w-3 h-3 text-[#007ab2] animate-spin" />}
          </div>
          
          <table className="ojs-table w-full">
             <tbody className="divide-y divide-[#eee]">
                {filtered.length === 0 && !loading ? (
                  <tr>
                    <td className="p-12 text-center text-[#999] text-[13px] italic">
                      No reviewers found matching &quot;{search}&quot;
                    </td>
                  </tr>
                ) : (
                  filtered.map(reviewer => (
                    <tr key={reviewer.id} className="hover:bg-[#fcfcfc] transition-colors group">
                       <td className="px-6 py-4">
                          <div className="flex items-center justify-between">
                             <div>
                                <div className="text-[13px] font-bold text-slate-800">{reviewer.fullName}</div>
                                <div className="text-[11px] text-slate-400 font-medium">{reviewer.email} {reviewer.affiliation && `| ${reviewer.affiliation}`}</div>
                             </div>
                             <button
                                onClick={() => handleAssign(reviewer.id)}
                                disabled={assigning === reviewer.id}
                                className="text-[10px] font-black text-[#007ab2] uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity hover:underline disabled:opacity-50"
                             >
                                {assigning === reviewer.id ? "Assigning..." : "Assign Reviewer"}
                             </button>
                          </div>
                       </td>
                    </tr>
                  ))
                )}
             </tbody>
          </table>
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
