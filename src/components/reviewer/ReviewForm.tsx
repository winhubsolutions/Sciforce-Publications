"use client";

import { useState } from "react";
import { submitReview } from "@/app/actions/reviewer-actions";
import { AlertCircle, CheckCircle, FileText } from "lucide-react";

interface ReviewFormProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  assignment: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  submission: any;
}

export default function ReviewForm({ assignment, submission }: ReviewFormProps) {
  const [commentsForAuthor, setCommentsForAuthor] = useState("");
  const [commentsForEditor, setCommentsForEditor] = useState("");
  const [recommendation, setRecommendation] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [completed, setCompleted] = useState(false);

  const handleSubmit = async () => {
    if (!recommendation) return alert("Please select a recommendation.");
    
    setSubmitting(true);
    try {
      await submitReview(assignment.id, {
        commentsForAuthor,
        commentsForEditor,
        recommendation
      });
      setCompleted(true);
    } catch (error) {
      console.error(error);
      alert("Failed to submit review.");
    } finally {
      setSubmitting(false);
    }
  };

  if (completed) {
    return (
      <div className="bg-emerald-50 border border-emerald-200 rounded-3xl p-12 text-center">
        <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6">
           <CheckCircle className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold text-emerald-900 mb-2">Review Submitted!</h2>
        <p className="text-emerald-700">Thank you for your expert feedback. The editor has been notified.</p>
        <button 
           onClick={() => window.location.href = "/"} // Rough redirect back to dashboard
           className="mt-8 px-6 py-3 bg-emerald-600 text-white font-bold rounded-xl shadow-lg hover:bg-emerald-700 transition-all"
        >
           Return to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* 1. Submission Details (Blinded) */}
      <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm">
         <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
            <FileText className="w-5 h-5 text-indigo-600" />
            Submission Details
         </h2>
         <div className="space-y-6">
            <div>
               <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">Title</label>
               <div className="text-lg font-bold text-slate-900">{submission.title}</div>
            </div>
            <div>
               <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">Abstract</label>
               <div className="text-slate-600 leading-relaxed">{submission.abstract}</div>
            </div>
            
            <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 flex items-center justify-between">
               <div className="flex items-center gap-3">
                  <div className="p-2 bg-white rounded-lg border border-slate-200 text-slate-500">
                     <FileText className="w-5 h-5" />
                  </div>
                  <div className="text-sm font-medium text-slate-700">Blind Manuscript.pdf</div>
               </div>
               <button className="text-indigo-600 font-bold text-sm hover:underline">Download</button>
            </div>
         </div>
         
         <div className="mt-6 flex items-center gap-2 text-sm text-slate-500 bg-slate-50 p-3 rounded-lg border border-slate-200">
             <AlertCircle className="w-4 h-4 text-slate-400" />
             <span>Review Type: <strong>Double Blind</strong> (Authors are anonymous)</span>
         </div>
      </div>

      {/* 2. Review Form */}
      <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm space-y-8">
         <h2 className="text-xl font-bold text-slate-900 mb-6">Reviewer Feedback</h2>
         
         <div className="space-y-6">
            <div className="space-y-2">
               <label className="font-bold text-slate-700">Comments for Author</label>
               <p className="text-sm text-slate-500">These comments will be visible to the author. Do <strong>not</strong> include your name.</p>
               <textarea 
                  rows={6}
                  value={commentsForAuthor}
                  onChange={e => setCommentsForAuthor(e.target.value)}
                  className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                  placeholder="Enter constructive feedback here..."
               />
            </div>

            <div className="space-y-2">
               <label className="font-bold text-slate-700">Comments for Editor (Confidential)</label>
               <p className="text-sm text-slate-500">These comments are only visible to the editor.</p>
               <textarea 
                  rows={4}
                  value={commentsForEditor}
                  onChange={e => setCommentsForEditor(e.target.value)}
                  className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                  placeholder="Private remarks..."
               />
            </div>

            <div className="space-y-2">
               <label className="font-bold text-slate-700">Recommendation</label>
               <select 
                 value={recommendation}
                 onChange={e => setRecommendation(e.target.value)}
                 className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all font-medium text-slate-700"
               >
                  <option value="" disabled>Select a recommendation...</option>
                  <option value="ACCEPT_SUBMISSION">Accept Submission</option>
                  <option value="REVISIONS_REQUIRED">Revisions Required</option>
                  <option value="RESUBMIT_FOR_REVIEW">Resubmit for Review</option>
                  <option value="DECLINE_SUBMISSION">Decline Submission</option>
               </select>
            </div>
         </div>

         <div className="pt-8 flex justify-end">
            <button 
               onClick={handleSubmit}
               disabled={submitting}
               className="px-8 py-3 bg-indigo-600 text-white font-bold rounded-xl shadow-lg shadow-indigo-200 hover:bg-indigo-700 disabled:opacity-50 flex items-center gap-2 transition-all"
            >
               {submitting ? "Submitting..." : "Submit Review"}
            </button>
         </div>
      </div>
    </div>
  );
}
