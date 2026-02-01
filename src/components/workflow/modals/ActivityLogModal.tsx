"use client";

import { useState } from "react";
import { X } from "lucide-react";
import EditorialHistory from "../EditorialHistory";

interface ActivityLogModalProps {
  isOpen: boolean;
  onClose: () => void;
  submissionId: string;
}

export default function ActivityLogModal({ isOpen, onClose, submissionId }: ActivityLogModalProps) {
  const [activeTab, setActiveTab] = useState<"history" | "notes">("history");

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white w-full max-w-5xl h-[80vh] shadow-2xl animate-in fade-in zoom-in duration-200 overflow-hidden rounded-sm flex flex-col">
        {/* Header */}
        <div className="bg-white px-6 py-4 flex justify-between items-center border-b border-[#ddd] shrink-0">
          <h2 className="text-[18px] font-normal text-[#101c2a]">Activity Log & Notes</h2>
          <button onClick={onClose} className="text-[#666] hover:text-[#101c2a] transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Tabs */}
        <div className="px-6 flex gap-8 border-b border-[#ddd] shrink-0">
          <button 
            onClick={() => setActiveTab("history")}
            className={`py-3 text-[14px] font-bold transition-colors border-b-2 ${activeTab === "history" ? "border-[#007ab2] text-[#007ab2]" : "border-transparent text-[#666] hover:text-[#007ab2]"}`}
          >
            History
          </button>
          <button 
            onClick={() => setActiveTab("notes")}
            className={`py-3 text-[14px] font-bold transition-colors border-b-2 ${activeTab === "notes" ? "border-[#007ab2] text-[#007ab2]" : "border-transparent text-[#666] hover:text-[#007ab2]"}`}
          >
            Notes
          </button>
          
          <div className="flex-1 flex justify-end items-center">
             <button className="flex items-center gap-1 text-[12px] font-bold text-[#007ab2] hover:underline">
                <div className="w-4 h-4 bg-[#5eb85e] rounded-full flex items-center justify-center text-white text-[10px] font-black">i</div>
                Help
             </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 bg-[#fcfcfc]">
          {activeTab === "history" ? (
             <EditorialHistory submissionId={submissionId} />
          ) : (
             <div className="p-20 text-center text-[#999] italic text-[14px]">
                No notes have been recorded for this submission yet.
             </div>
          )}
        </div>
      </div>
    </div>
  );
}
