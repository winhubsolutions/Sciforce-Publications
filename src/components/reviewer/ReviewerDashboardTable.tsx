"use client";

import { FileText, Clock, CheckCircle, XCircle, ChevronRight } from "lucide-react";
import { respondToReview } from "@/app/actions/reviewer-actions";
import { useState } from "react";
import Link from "next/link";

interface ReviewAssignmentWithSubmission {
  id: string;
  status: string;
  submission: {
    title: string;
  };
  dateAssigned: Date;
  dateResponse: Date | null;
}

interface ReviewerDashboardTableProps {
  assignments: ReviewAssignmentWithSubmission[];
  subdomain: string;
}

export default function ReviewerDashboardTable({ assignments, subdomain }: ReviewerDashboardTableProps) {
  const [loadingId, setLoadingId] = useState<string | null>(null);

  const handleResponse = async (id: string, response: "ACCEPTED" | "DECLINED") => {
    setLoadingId(id);
    try {
      await respondToReview(id, response);
    } catch (error) {
      console.error(error);
    } finally {
      setLoadingId(null);
    }
  };

  if (assignments.length === 0) {
    return (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center text-slate-400">
            <Clock className="w-12 h-12 mx-auto mb-4 opacity-20" />
            <p className="font-medium">No pending assignments at the moment.</p>
        </div>
    );
  }

  return (
    <div className="space-y-6">
      {assignments.map(assignment => (
        <div 
          key={assignment.id} 
          className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm transition-all flex flex-col md:flex-row md:items-center justify-between gap-6"
        >
          <div className="flex items-start gap-6">
            <div className="w-14 h-14 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center flex-shrink-0">
               <FileText className="w-6 h-6" />
            </div>
            <div>
               <h3 className="font-bold text-slate-900 leading-tight mb-2 text-lg">{assignment.submission.title}</h3>
               <div className="flex flex-wrap items-center gap-4 text-xs font-bold uppercase tracking-wider">
                  <span className={`px-2 py-1 rounded ${
                      assignment.status === 'PENDING' ? 'bg-amber-100 text-amber-700' : 
                      assignment.status === 'ACCEPTED' ? 'bg-emerald-100 text-emerald-700' :
                      'bg-red-100 text-red-700'
                  }`}>
                    {assignment.status}
                  </span>
                  <span className="text-slate-400">Assigned: {new Date(assignment.dateAssigned).toLocaleDateString()}</span>
                  {assignment.dateResponse && (
                     <span className="text-slate-400">Response: {new Date(assignment.dateResponse).toLocaleDateString()}</span>
                  )}
               </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
             {assignment.status === 'PENDING' && (
                <>
                  <button 
                    onClick={() => handleResponse(assignment.id, "ACCEPTED")}
                    disabled={!!loadingId}
                    className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 transition-colors disabled:opacity-50"
                  >
                    <CheckCircle className="w-4 h-4" /> Accept
                  </button>
                  <button 
                    onClick={() => handleResponse(assignment.id, "DECLINED")}
                    disabled={!!loadingId}
                    className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-600 rounded-xl font-bold hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-colors disabled:opacity-50"
                  >
                    <XCircle className="w-4 h-4" /> Decline
                  </button>
                </>
             )}
             
             {assignment.status === 'ACCEPTED' && (
                <Link 
                   href={`/${subdomain}/dashboard/reviewer/review/${assignment.id}`}
                   className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-xl font-bold shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all"
                >
                    Continue Review <ChevronRight className="w-4 h-4" />
                </Link>
             )}

             {assignment.status === 'DECLINED' && (
                <div className="flex items-center gap-2 text-slate-400 font-medium text-sm">
                   <XCircle className="w-4 h-4" /> Declined
                </div>
             )}
          </div>
        </div>
      ))}
    </div>
  );
}
