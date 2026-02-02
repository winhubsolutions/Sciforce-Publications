"use client";

import { useState, useEffect } from "react";
import { Save, Plus, Trash2, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import EmailTemplateManager from "./EmailTemplateManager";
import PublisherLibraryManager from "./PublisherLibraryManager";
import ReviewFormManager from "./ReviewFormManager";
import { getJournalWorkflowSettings, updateJournalWorkflow } from "@/app/actions/settings-actions";

export default function WorkflowSettingsManager({ journalId }: { journalId: string }) {
  const [activeTab, setActiveTab] = useState("submission");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null);

  // Form State
  const [authorGuidelines, setAuthorGuidelines] = useState("");
  const [submissionChecklist, setSubmissionChecklist] = useState<string[]>([]);
  const [reviewerInstructions, setReviewerInstructions] = useState("");
  const [newItem, setNewItem] = useState("");

  useEffect(() => {
    async function load() {
        setLoading(true);
        try {
            const data = await getJournalWorkflowSettings(journalId);
            if (data) {
                setAuthorGuidelines(data.authorGuidelines || "");
                setSubmissionChecklist(data.submissionChecklist || [
                  'The submission has not been previously published.',
                  'The submission file is in Microsoft Word or RTF format.',
                  'Where available, URLs for the references have been provided.',
                  'The text is single-spaced; uses a 12-point font.'
                ]);
                setReviewerInstructions(data.reviewerInstructions || "");
            }
        } catch (err) {
            console.error("Failed to load workflow settings:", err);
        } finally {
            setLoading(false);
        }
    }
    load();
  }, [journalId]);

  const handleSave = async () => {
    setSaving(true);
    setStatus(null);
    try {
        await updateJournalWorkflow(journalId, {
            authorGuidelines,
            submissionChecklist,
            reviewerInstructions
        });
        setStatus({ type: 'success', message: 'Settings saved successfully' });
        setTimeout(() => setStatus(null), 3000);
    } catch (err) {
        console.error("Failed to save workflow settings:", err);
        setStatus({ type: 'error', message: 'Failed to save settings' });
    } finally {
        setSaving(false);
    }
  };

  const addChecklistItem = () => {
    if (!newItem.trim()) return;
    setSubmissionChecklist([...submissionChecklist, newItem.trim()]);
    setNewItem("");
  };

  const removeChecklistItem = (index: number) => {
    setSubmissionChecklist(submissionChecklist.filter((_, i) => i !== index));
  };

  if (loading) {
    return (
        <div className="flex flex-col items-center justify-center p-20 bg-white border border-slate-200 rounded-md">
            <Loader2 className="w-8 h-8 text-[#007ab2] animate-spin mb-4" />
            <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Loading Workflow Engine...</p>
        </div>
    );
  }

  return (
    <div className="bg-[#f2f5f9] min-h-screen">
      <div className="flex items-end gap-1 mb-0">
        {[
          { id: "submission", label: "Submission" },
          { id: "review", label: "Review" },
          { id: "review-forms", label: "Review Forms" },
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
                <div className="flex justify-between items-center">
                    <label className="text-[11px] font-black text-[#1a2b3c] uppercase tracking-widest">Author Guidelines</label>
                    {status && (
                        <span className={`text-[10px] font-bold flex items-center gap-1 ${status.type === 'success' ? 'text-emerald-600' : 'text-rose-600'}`}>
                            {status.type === 'success' ? <CheckCircle2 className="w-3 h-3" /> : <AlertCircle className="w-3 h-3" />}
                            {status.message}
                        </span>
                    )}
                </div>
                <textarea 
                  rows={10}
                  className="ojs-input min-h-[200px] border-slate-200 shadow-sm font-serif text-[15px] leading-relaxed"
                  placeholder="Enter detailed guidelines for authors..."
                  value={authorGuidelines}
                  onChange={e => setAuthorGuidelines(e.target.value)}
                />
                <p className="text-[10px] text-slate-400 font-medium italic">Standard policy: Clear, concise submission instructions.</p>
              </div>

              {/* Submission Checklist Section */}
              <div className="space-y-3">
                <label className="text-[11px] font-black text-[#1a2b3c] uppercase tracking-widest">Submission Checklist</label>
                <div className="space-y-1 bg-[#f8fbfe] p-6 border border-[#e1eef9] rounded-sm">
                  {submissionChecklist.map((item, i) => (
                    <div key={i} className="flex items-center gap-4 text-[12px] font-medium text-[#444] bg-white px-4 py-3 border border-slate-100/50 shadow-[0_1px_2px_rgba(0,0,0,0.02)] group">
                      <span className="text-[#007ab2] font-black w-5 text-center">{i+1}.</span>
                      <span className="flex-1">{item}</span>
                      <button 
                        onClick={() => removeChecklistItem(i)}
                        className="text-[#c0cad4] hover:text-red-600 text-[10px] uppercase font-bold tracking-wider transition-colors ml-auto mr-1 opacity-0 group-hover:opacity-100"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                  <div className="pt-4 flex gap-2">
                    <input 
                        type="text"
                        placeholder="New checklist item..."
                        className="ojs-input flex-1 py-1 text-[13px]"
                        value={newItem}
                        onChange={e => setNewItem(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && addChecklistItem()}
                    />
                    <button 
                        onClick={addChecklistItem}
                        className="ojs-btn ojs-btn-secondary flex items-center gap-1 px-4 py-1 text-[11px]"
                    >
                        <Plus className="w-3 h-3" /> Add Item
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
                  className="ojs-input font-serif text-[15px] leading-relaxed"
                  placeholder="Instructions for reviewers concerning the review process..."
                  value={reviewerInstructions}
                  onChange={e => setReviewerInstructions(e.target.value)}
                />
              </div>
            </div>
          )}

          {activeTab === "review-forms" && (
            <ReviewFormManager journalId={journalId} />
          )}

          {activeTab === "library" && (
            <PublisherLibraryManager journalId={journalId} />
          )}

          {activeTab === "emails" && (
            <EmailTemplateManager journalId={journalId} />
          )}

          {activeTab !== "emails" && activeTab !== "library" && activeTab !== "review-forms" && (
            <div className="pt-12 border-t border-slate-100 flex justify-end">
              <button 
                onClick={handleSave}
                disabled={saving}
                className="ojs-btn ojs-btn-primary flex items-center gap-2 px-8 py-3 min-w-[200px] justify-center"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                {saving ? 'Saving...' : 'Save Workflow Settings'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
