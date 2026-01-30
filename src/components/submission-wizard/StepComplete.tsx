"use client";

import { CheckCircle } from "lucide-react";
import Link from "next/link";

export default function StepComplete({ submissionId }: { submissionId: string }) {
  return (
    <div className="max-w-lg mx-auto text-center py-12">
       <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle className="w-10 h-10" />
       </div>
       <h2 className="text-3xl font-bold text-slate-900 mb-4">Submission Received!</h2>
       <p className="text-slate-500 mb-8 leading-relaxed">
         Thank you for submitting to the journal. An editor has been notified and will review your submission shortly.
       </p>
       
       <div className="flex flex-col gap-3">
          <Link 
            href="/dashboard/author" 
            className="w-full py-3 bg-slate-900 text-white font-bold rounded-xl hover:bg-slate-800 transition-all flex items-center justify-center gap-2 shadow-lg shadow-slate-200"
          >
             Return to Dashboard
          </Link>
          <Link 
            href={`/dashboard/author/submission/${submissionId}`}
            className="w-full py-3 bg-white text-slate-700 font-bold rounded-xl border border-slate-200 hover:bg-slate-50 transition-all"
          >
             View Submission
          </Link>
       </div>
    </div>
  );
}
