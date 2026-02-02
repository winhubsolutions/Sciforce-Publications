"use client";

import { X, FileText, MessageSquare, CheckCircle2, User } from "lucide-react";

interface ReviewDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  review: any;
}

export default function ReviewDetailsModal({ isOpen, onClose, review }: ReviewDetailsModalProps) {
  if (!isOpen || !review) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-3xl rounded-xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <div>
            <h3 className="text-[11px] font-black uppercase text-slate-400 tracking-widest">Review Details</h3>
            <p className="text-sm font-bold text-slate-800 mt-0.5 flex items-center gap-2">
                <User className="w-3.5 h-3.5 text-[#007ab2]" />
                {review.reviewer?.fullName || "Anonymous Reviewer"}
            </p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white hover:shadow-sm rounded-lg transition-all text-slate-400 hover:text-slate-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-8 space-y-10">
          {/* Status & Recommendation */}
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-1.5 p-4 bg-slate-50 border border-slate-100 rounded-xl">
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Recommendation</label>
                <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    <span className="text-[13px] font-bold text-slate-800">{review.recommendation?.replace(/_/g, " ") || "No Recommendation"}</span>
                </div>
            </div>
            <div className="space-y-1.5 p-4 bg-slate-50 border border-slate-100 rounded-xl">
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Review Method</label>
                <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-[#007ab2]" />
                    <span className="text-[13px] font-bold text-slate-800">{review.reviewMethod?.replace(/_/g, " ") || "Double Blind"}</span>
                </div>
            </div>
          </div>

          {/* Structured Form Responses */}
          {review.reviewForm && (
            <div className="space-y-6">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                    <FileText className="w-4 h-4 text-[#007ab2]" />
                    <h4 className="text-[11px] font-black uppercase text-slate-800 tracking-widest">{review.reviewForm.title}</h4>
                </div>
                <div className="space-y-6">
                    {review.reviewForm.elements.map((el: any) => {
                        const response = review.formResponses?.find((r: any) => r.elementId === el.id);
                        return (
                            <div key={el.id} className="space-y-2">
                                <label className="text-[12px] font-bold text-slate-600 italic block">Q: {el.question}</label>
                                <div className="p-4 bg-white border border-slate-100 rounded-xl text-[13px] text-slate-800 leading-relaxed shadow-sm min-h-[40px]">
                                    {response ? (
                                        el.type === 'SCALE' ? (
                                            <div className="flex items-center gap-1.5">
                                                <div className="px-2.5 py-0.5 bg-indigo-50 text-indigo-700 rounded-full font-black text-xs border border-indigo-100">
                                                    {response.value}
                                                </div>
                                                <span className="text-slate-400 text-[11px] font-medium">/ 5</span>
                                            </div>
                                        ) : (
                                            response.value
                                        )
                                    ) : (
                                        <span className="text-slate-300 italic">No response provided</span>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
          )}

          {/* General Comments */}
          <div className="space-y-6">
             <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                <MessageSquare className="w-4 h-4 text-[#007ab2]" />
                <h4 className="text-[11px] font-black uppercase text-slate-800 tracking-widest">Overall Comments</h4>
             </div>
             
             <div className="space-y-4">
                <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Comments for Author</label>
                    <div className="p-5 bg-indigo-50/30 border border-indigo-100 rounded-xl text-[13px] text-slate-800 leading-relaxed italic">
                        {review.commentsForAuthor || "No comments for the author."}
                    </div>
                </div>
                <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Comments for Editor (Confidential)</label>
                    <div className="p-5 bg-slate-50 border border-slate-200 rounded-xl text-[13px] text-slate-800 leading-relaxed italic">
                        {review.comments || "No private comments for the editor."}
                    </div>
                </div>
             </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-8 py-5 border-t border-slate-100 bg-slate-50/50 flex justify-end">
          <button onClick={onClose} className="ojs-btn ojs-btn-secondary px-8 py-2">Close Review</button>
        </div>
      </div>
    </div>
  );
}
