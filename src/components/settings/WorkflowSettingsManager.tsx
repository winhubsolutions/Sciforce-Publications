"use client";

import { useState } from "react";
import { Save } from "lucide-react";
import EmailTemplateManager from "./EmailTemplateManager";
import PublisherLibraryManager from "./PublisherLibraryManager";

export default function WorkflowSettingsManager({ journalId }: { journalId: string }) {
  const [activeTab, setActiveTab] = useState("submission");

  return (
    <div className="bg-[#f2f5f9] min-h-screen p-6">
      <div className="flex items-end gap-1 mb-0">
        {[
          { id: "submission", label: "Submission" },
          { id: "review", label: "Review" },
          { id: "library", label: "Publisher Library" },
          { id: "emails", label: "Emails" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-5 py-2.5 text-[13px] font-bold transition-all border border-transparent border-b-0 rounded-t-md relative ${
              activeTab === tab.id
                ? "bg-white border-slate-200 text-[#1a2b3c] z-10 -mb-[1px] shadow-sm before:content-[''] before:absolute before:top-0 before:left-0 before:right-0 before:h-[3px] before:bg-[#007ab2] before:rounded-t-md"
                : "text-[#708090] hover:text-[#1a2b3c]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="bg-white border border-slate-200 shadow-sm min-h-[600px] rounded-b-md">
        <div className="p-8">
          {activeTab === "submission" && (
            <div className="space-y-8 max-w-4xl">
              {/* Author Guidelines Section */}
              <div className="space-y-2">
                <label className="text-[11px] font-black text-[#1a2b3c] uppercase tracking-widest">Author Guidelines</label>
                <textarea 
                  rows={10}
                  className="ojs-input min-h-[200px] border-slate-200 shadow-sm"
                  placeholder="Enter detailed guidelines for authors..."
                />
                <p className="text-[10px] text-slate-400 font-medium italic">Standard policy: Clear, concise submission instructions.</p>
              </div>

              {/* Submission Checklist Section */}
              <div className="space-y-3">
                <label className="text-[11px] font-black text-[#1a2b3c] uppercase tracking-widest">Submission Checklist</label>
                <div className="space-y-1 bg-[#f8fbfe] p-6 border border-[#e1eef9] rounded-sm">
                  {[
                    'The submission has not been previously published.',
                    'The submission file is in Microsoft Word or RTF format.',
                    'Where available, URLs for the references have been provided.',
                    'The text is single-spaced; uses a 12-point font.'
                  ].map((item, i) => (
                    <div key={i} className="flex items-center gap-4 text-[12px] font-medium text-[#444] bg-white px-4 py-3 border border-slate-100/50 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
                      <span className="text-[#007ab2] font-black w-5 text-center">{i+1}.</span>
                      <span className="flex-1">{item}</span>
                      <button className="text-[#c0cad4] hover:text-red-600 text-[10px] uppercase font-bold tracking-wider transition-colors ml-auto mr-1">Remove</button>
                    </div>
                  ))}
                  <div className="pt-4">
                    <button className="text-[11px] font-black text-[#007ab2] uppercase hover:underline flex items-center gap-1 transition-all">
                      <span className="text-lg leading-none font-normal">+</span> Add Checklist Item
                    </button>
                  </div>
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
            <div className="pt-12 border-t border-slate-100 flex justify-end">
              <button className="ojs-btn ojs-btn-primary flex items-center gap-2 px-8 py-3">
                <Save className="w-4 h-4" /> Save Workflow Settings
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
