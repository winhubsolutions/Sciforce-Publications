"use client";

import { useState } from "react";
import { X } from "lucide-react";

interface SubmissionMetadataModalProps {
  isOpen: boolean;
  onClose: () => void;
  submission: any;
}

export default function SubmissionMetadataModal({ isOpen, onClose, submission }: SubmissionMetadataModalProps) {
  const [activeTab, setActiveTab] = useState<"title" | "metadata" | "contributors">("title");

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white w-full max-w-4xl h-[80vh] shadow-2xl overflow-hidden rounded-sm flex flex-col">
        {/* Header */}
        <div className="bg-white px-6 py-4 flex justify-between items-center border-b border-[#ddd] shrink-0">
          <h2 className="text-[18px] font-normal text-[#101c2a]">Submission Metadata</h2>
          <button onClick={onClose} className="text-[#666] hover:text-[#101c2a] transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Tabs */}
        <div className="px-6 flex gap-8 border-b border-[#ddd] shrink-0 bg-[#f8f8f8]">
          <button 
            onClick={() => setActiveTab("title")}
            className={`py-3 text-[13px] font-bold transition-colors border-b-2 ${activeTab === "title" ? "border-[#007ab2] text-[#007ab2]" : "border-transparent text-[#666] hover:text-[#007ab2]"}`}
          >
            Title & Abstract
          </button>
          <button 
            onClick={() => setActiveTab("metadata")}
            className={`py-3 text-[13px] font-bold transition-colors border-b-2 ${activeTab === "metadata" ? "border-[#007ab2] text-[#007ab2]" : "border-transparent text-[#666] hover:text-[#007ab2]"}`}
          >
            Metadata
          </button>
          <button 
            onClick={() => setActiveTab("contributors")}
            className={`py-3 text-[13px] font-bold transition-colors border-b-2 ${activeTab === "contributors" ? "border-[#007ab2] text-[#007ab2]" : "border-transparent text-[#666] hover:text-[#007ab2]"}`}
          >
            Contributors
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-8 bg-white">
          {activeTab === "title" && (
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-[13px] font-bold text-[#333]">Title</label>
                <div className="p-3 border border-[#ddd] text-[13px] text-[#444] bg-[#fcfcfc]">{submission.title}</div>
              </div>
              {submission.subtitle && (
                <div className="space-y-2">
                  <label className="text-[13px] font-bold text-[#333]">Subtitle</label>
                  <div className="p-3 border border-[#ddd] text-[13px] text-[#444] bg-[#fcfcfc]">{submission.subtitle}</div>
                </div>
              )}
              <div className="space-y-2">
                <label className="text-[13px] font-bold text-[#333]">Abstract</label>
                <div className="p-4 border border-[#ddd] text-[13px] text-[#444] bg-[#fcfcfc] prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: submission.abstract }} />
              </div>
            </div>
          )}

          {activeTab === "metadata" && (
            <div className="space-y-6">
               <div className="space-y-2">
                <label className="text-[13px] font-bold text-[#333]">Keywords</label>
                <div className="flex flex-wrap gap-2">
                   {submission.keywords?.map((k: string) => (
                     <span key={k} className="px-2 py-1 bg-[#eee] border border-[#ddd] text-[11px] font-medium">{k}</span>
                   )) || <span className="text-[#999] italic">None</span>}
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[13px] font-bold text-[#333]">Supporting Agencies</label>
                <div className="p-3 border border-[#ddd] text-[13px] text-[#444] bg-[#fcfcfc]">{submission.agencies?.join(", ") || "None"}</div>
              </div>
            </div>
          )}

          {activeTab === "contributors" && (
            <div className="space-y-4">
               <table className="ojs-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Primary</th>
                    </tr>
                  </thead>
                  <tbody>
                    {/* In a real app, this would map over submission.contributors */}
                    <tr>
                      <td className="font-bold text-[#333]">{submission.author?.fullName}</td>
                      <td>{submission.author?.email}</td>
                      <td>Author</td>
                      <td>Yes</td>
                    </tr>
                  </tbody>
               </table>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-[#eee] flex justify-end gap-3 bg-[#f8f8f8]">
           <button onClick={onClose} className="ojs-btn ojs-btn-primary px-8">Close</button>
        </div>
      </div>
    </div>
  );
}
