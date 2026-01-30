"use client";

import { useState } from "react";
import { Mail, Save, RotateCcw, Search, Eye } from "lucide-react";

const INITIAL_TEMPLATES = [
  { 
    id: "SUBMISSION_ACK", 
    name: "Submission Acknowledgment", 
    subject: "Submission Received: {$submissionTitle}", 
    body: "Dear {$authorName},\n\nThank you for submitting your manuscript, \"{$submissionTitle}\", to {$journalName}. You can track your submission progress at the link below.\n\nBest regards,\nEditorial Office"
  },
  { 
    id: "REVIEW_REQUEST", 
    name: "Reviewer Invitation", 
    subject: "Review Invitation: {$submissionTitle}", 
    body: "Dear {$reviewerName},\n\nI believe your expertise would be valuable for reviewing the manuscript \"{$submissionTitle}\". Please let us know if you can complete this review within 14 days.\n\nSincerely,\n{$editorName}"
  },
  { 
    id: "DECISION_ACCEPT", 
    name: "Decision: Accept", 
    subject: "Acceptance Notice: {$submissionTitle}", 
    body: "Dear {$authorName},\n\nWe are pleased to inform you that your manuscript, \"{$submissionTitle}\", has been accepted for publication in {$journalName}.\n\nCongratulations!"
  }
];

export default function EmailTemplateManager() {
  const [templates, setTemplates] = useState(INITIAL_TEMPLATES);
  const [selectedId, setSelectedId] = useState(templates[0].id);
  const [search, setSearch] = useState("");

  const selectedTemplate = templates.find(t => t.id === selectedId)!;

  const handleUpdate = (field: 'subject' | 'body', value: string) => {
    setTemplates(prev => prev.map(t => t.id === selectedId ? { ...t, [field]: value } : t));
  };

  const filteredTemplates = templates.filter(t => t.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="ojs-box bg-white overflow-hidden flex flex-col md:flex-row h-[700px]">
      {/* Sidebar List - Industrial */}
      <div className="w-full md:w-80 border-r border-slate-200 flex flex-col bg-slate-50">
        <div className="p-4 bg-white border-b border-slate-200">
           <div className="relative">
             <Search className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-slate-400" />
             <input 
                type="text" 
                placeholder="FIND TEMPLATES..."
                className="ojs-input pl-8 py-1.5 text-[10px] font-black tracking-widest uppercase"
                value={search}
                onChange={e => setSearch(e.target.value)}
             />
           </div>
        </div>
        <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
          {filteredTemplates.map(t => (
            <button
                key={t.id}
                onClick={() => setSelectedId(t.id)}
                className={`w-full text-left p-4 transition-all border-l-4 ${selectedId === t.id ? 'bg-white border-l-[#007ab2] shadow-sm' : 'border-l-transparent hover:bg-slate-100'}`}
            >
                <div className="text-[11px] font-black text-slate-800 uppercase tracking-tight line-clamp-1">{t.name}</div>
                <div className="text-[9px] font-black text-slate-400 mt-1 uppercase tracking-widest">{t.id}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Editor Area - Industrial */}
      <div className="flex-1 flex flex-col bg-slate-50/20">
        <div className="px-8 py-4 bg-white border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-[#007ab2]" />
                <div>
                    <h2 className="text-xs font-black text-slate-900 uppercase tracking-widest">{selectedTemplate.name}</h2>
                </div>
            </div>
            <div className="flex gap-2">
                <button title="Reset to default" className="p-2 text-slate-400 hover:text-slate-600">
                    <RotateCcw className="w-4 h-4" />
                </button>
                <button className="ojs-btn ojs-btn-primary flex items-center gap-2">
                    <Save className="w-3.5 h-3.5" /> Save Template
                </button>
            </div>
        </div>

        <div className="p-8 space-y-6 flex-1 overflow-y-auto">
            <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Subject Line Template</label>
                <input 
                    type="text" 
                    className="ojs-input font-bold"
                    value={selectedTemplate.subject}
                    onChange={e => handleUpdate('subject', e.target.value)}
                />
            </div>

            <div className="space-y-2 flex-1 flex flex-col">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Email Body (Plain Text)</label>
                <textarea 
                    className="ojs-input flex-1 font-mono leading-relaxed min-h-[350px] text-xs resize-none"
                    value={selectedTemplate.body}
                    onChange={e => handleUpdate('body', e.target.value)}
                />
            </div>

            <div className="p-4 bg-white border border-slate-200 flex gap-4">
                <Eye className="w-4 h-4 text-[#007ab2] shrink-0 mt-0.5" />
                <div className="text-[11px] font-bold text-slate-600">
                    <p className="font-black uppercase tracking-widest mb-2 border-b border-slate-100 pb-1">Dynamic Placeholders</p>
                    <div className="flex flex-wrap gap-2">
                        {['{$submissionTitle}', '{$authorName}', '{$journalName}', '{$editorName}', '{$reviewerName}'].map(v => (
                            <code key={v} className="bg-slate-50 px-2 py-0.5 border border-slate-200 text-[#007ab2] font-mono text-[10px] uppercase tracking-tighter">{v}</code>
                        ))}
                    </div>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
}
