"use client";

import { useState } from "react";
import { Save } from "lucide-react";
import EmailTemplateManager from "./EmailTemplateManager";

import PublisherLibraryManager from "./PublisherLibraryManager";

export default function WorkflowSettingsManager({ journalId }: { journalId: string }) {
  const [activeTab, setActiveTab] = useState("submission");

  return (
    <div className="ojs-box bg-white overflow-hidden">
      <div className="ojs-box-header flex gap-6 px-6 bg-slate-50 border-b border-slate-200">
         <button 
           onClick={() => setActiveTab("submission")}
           className={`py-3 text-[10px] font-black uppercase tracking-widest border-b-2 transition-all ${activeTab === 'submission' ? 'border-[#007ab2] text-[#007ab2]' : 'border-transparent text-slate-400 hover:text-slate-600'}`}
         >
            Submission
         </button>
         <button 
           onClick={() => setActiveTab("review")}
           className={`py-3 text-[10px] font-black uppercase tracking-widest border-b-2 transition-all ${activeTab === 'review' ? 'border-[#007ab2] text-[#007ab2]' : 'border-transparent text-slate-400 hover:text-slate-600'}`}
         >
            Review
         </button>
         <button 
           onClick={() => setActiveTab("library")}
           className={`py-3 text-[10px] font-black uppercase tracking-widest border-b-2 transition-all ${activeTab === 'library' ? 'border-[#007ab2] text-[#007ab2]' : 'border-transparent text-slate-400 hover:text-slate-600'}`}
         >
            Publisher Library
         </button>
         <button 
           onClick={() => setActiveTab("emails")}
           className={`py-3 text-[10px] font-black uppercase tracking-widest border-b-2 transition-all ${activeTab === 'emails' ? 'border-[#007ab2] text-[#007ab2]' : 'border-transparent text-slate-400 hover:text-slate-600'}`}
         >
            Emails
         </button>
      </div>

      <div className="p-8">
         {activeTab === "submission" && (
           <div className="space-y-8 max-w-4xl">
              <div className="space-y-2">
                 <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Author Guidelines</label>
                 <textarea 
                    rows={8}
                    className="ojs-input"
                    placeholder="Enter detailed guidelines for authors..."
                 />
                 <p className="text-[9px] text-slate-400 font-bold italic">Standard policy: Clear, concise submission instructions.</p>
              </div>

              <div className="space-y-3">
                 <h4 className="text-[11px] font-black text-slate-800 uppercase tracking-widest border-b border-slate-100 pb-2">Submission Checklist</h4>
                 <div className="space-y-3 bg-slate-50 p-6 border border-slate-200">
                    {[
                       'The submission has not been previously published.',
                       'The submission file is in Microsoft Word or RTF format.',
                       'Where available, URLs for the references have been provided.',
                       'The text is single-spaced; uses a 12-point font.'
                    ].map((item, i) => (
                       <div key={i} className="flex items-center gap-4 text-[11px] font-bold text-slate-700 bg-white p-2 border border-slate-100">
                          <span className="text-[#007ab2] font-black">{i+1}.</span>
                          <span className="flex-1">{item}</span>
                          <button className="text-slate-300 hover:text-red-600 text-[10px] uppercase font-black">Remove</button>
                       </div>
                    ))}
                    <button className="text-[10px] font-black text-[#007ab2] uppercase hover:underline mt-2">+ Add Checklist Item</button>
                 </div>
              </div>
           </div>
         )}

         {activeTab === "review" && (
            <div className="space-y-8 max-w-3xl">
               <div className="grid grid-cols-2 gap-8">
                  <div className="space-y-2">
                     <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Default Review Mode</label>
                     <select className="ojs-input font-bold">
                        <option>Double Blind</option>
                        <option>Single Blind</option>
                        <option>Open Review</option>
                     </select>
                  </div>
                  <div className="space-y-2">
                     <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Review Deadline (Days)</label>
                     <input type="number" className="ojs-input font-bold" defaultValue={4} />
                  </div>
               </div>

               <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Reviewer Instructions</label>
                  <textarea 
                    rows={6}
                    className="ojs-input"
                    placeholder="Instructions for reviewers concerning the review process..."
                  />
               </div>
            </div>
         )}

         {activeTab === "library" && (
            <PublisherLibraryManager journalId={journalId} />
         )}

         {activeTab === "emails" && (
            <EmailTemplateManager />
         )}

         {activeTab !== "emails" && activeTab !== "library" && (
            <div className="pt-8 border-t border-slate-100 flex justify-end">
               <button className="ojs-btn ojs-btn-primary flex items-center gap-2">
                  <Save className="w-3.5 h-3.5" /> Save Workflow Settings
               </button>
            </div>
         )}
      </div>
    </div>
  );
}
