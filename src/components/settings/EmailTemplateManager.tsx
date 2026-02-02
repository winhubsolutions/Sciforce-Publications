"use client";

import { useState, useEffect } from "react";
import { Mail, Save, RotateCcw, Search, Eye, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { getEmailTemplates, updateEmailTemplate, initializeTemplates, resetEmailTemplate } from "@/app/actions/email-actions";

interface EmailTemplate {
    id: string;
    key: string;
    name: string;
    subject: string;
    body: string;
}

export default function EmailTemplateManager({ journalId }: { journalId: string }) {
  const [templates, setTemplates] = useState<EmailTemplate[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null);

  useEffect(() => {
    async function load() {
        setLoading(true);
        try {
            await initializeTemplates(journalId);
            const data = await getEmailTemplates(journalId);
            setTemplates(data);
            if (data.length > 0) setSelectedId(data[0].id);
        } catch (err) {
            console.error("Failed to load templates:", err);
        } finally {
            setLoading(false);
        }
    }
    load();
  }, [journalId]);

  const selectedTemplate = templates.find(t => t.id === selectedId);

  const handleUpdateLocal = (field: 'subject' | 'body', value: string) => {
    setTemplates(prev => prev.map(t => t.id === selectedId ? { ...t, [field]: value } : t));
  };

  const handleSave = async () => {
    if (!selectedTemplate) return;
    setSaving(true);
    setStatus(null);
    try {
        await updateEmailTemplate(selectedTemplate.id, {
            subject: selectedTemplate.subject,
            body: selectedTemplate.body
        });
        setStatus({ type: 'success', message: 'Template saved successfully' });
        setTimeout(() => setStatus(null), 3000);
    } catch (err) {
        console.error("Failed to save template:", err);
        setStatus({ type: 'error', message: 'Failed to save template' });
    } finally {
        setSaving(false);
    }
  };

  const handleReset = async () => {
    if (!selectedTemplate) return;
    if (!confirm("Are you sure you want to reset this template to its default content?")) return;
    
    setSaving(true);
    setStatus(null);
    try {
        await resetEmailTemplate(selectedTemplate.id);
        const data = await getEmailTemplates(journalId);
        setTemplates(data);
        setStatus({ type: 'success', message: 'Template reset to default' });
        setTimeout(() => setStatus(null), 3000);
    } catch (err) {
        console.error("Failed to reset template:", err);
        setStatus({ type: 'error', message: 'Failed to reset template' });
    } finally {
        setSaving(false);
    }
  };

  const filteredTemplates = templates.filter(t => t.name.toLowerCase().includes(search.toLowerCase()));

  if (loading) {
    return (
        <div className="flex flex-col items-center justify-center p-20 border border-slate-200 rounded-md bg-white">
            <Loader2 className="w-8 h-8 text-[#007ab2] animate-spin mb-4" />
            <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Loading Email Repository...</p>
        </div>
    );
  }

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
                <div className="text-[9px] font-black text-slate-400 mt-1 uppercase tracking-widest">{t.key}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Editor Area - Industrial */}
      <div className="flex-1 flex flex-col bg-slate-50/20">
        {!selectedTemplate ? (
            <div className="flex-1 flex items-center justify-center text-slate-400 font-bold italic">
                Select a template to view details
            </div>
        ) : (
            <>
                <div className="px-8 py-4 bg-white border-b border-slate-200 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <Mail className="w-4 h-4 text-[#007ab2]" />
                        <div className="flex items-center gap-3">
                            <h2 className="text-xs font-black text-slate-900 uppercase tracking-widest">{selectedTemplate.name}</h2>
                            {status && (
                                <span className={`text-[10px] font-bold flex items-center gap-1 ${status.type === 'success' ? 'text-emerald-600' : 'text-rose-600'}`}>
                                    {status.type === 'success' ? <CheckCircle2 className="w-3 h-3" /> : <AlertCircle className="w-3 h-3" />}
                                    {status.message}
                                </span>
                            )}
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <button 
                            onClick={handleReset}
                            disabled={saving}
                            title="Reset to default" 
                            className="p-2 text-slate-400 hover:text-slate-600 disabled:opacity-50"
                        >
                            <RotateCcw className="w-4 h-4" />
                        </button>
                        <button 
                            onClick={handleSave}
                            disabled={saving}
                            className="ojs-btn ojs-btn-primary flex items-center gap-2 min-w-[140px] justify-center"
                        >
                            {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                            {saving ? 'Saving...' : 'Save Template'}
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
                            onChange={e => handleUpdateLocal('subject', e.target.value)}
                        />
                    </div>

                    <div className="space-y-2 flex-1 flex flex-col">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Email Body (Plain Text)</label>
                        <textarea 
                            className="ojs-input flex-1 font-mono leading-relaxed min-h-[350px] text-xs resize-none"
                            value={selectedTemplate.body}
                            onChange={e => handleUpdateLocal('body', e.target.value)}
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
            </>
        )}
      </div>
    </div>
  );
}
