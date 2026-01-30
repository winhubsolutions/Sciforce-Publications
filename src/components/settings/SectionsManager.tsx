"use client";

import { useState } from "react";
import { createSection, updateSection, deleteSection } from "@/app/actions/settings-actions";
import { Plus, Edit2, Trash2, X, Check, AlertCircle } from "lucide-react";

interface Section {
  id: string;
  title: string;
  abbrev: string | null;
}

interface SectionsManagerProps {
  journalId: string;
  sections: Section[];
}

export default function SectionsManager({ journalId, sections }: SectionsManagerProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({ title: "", abbrev: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const resetForm = () => {
    setFormData({ title: "", abbrev: "" });
    setEditingId(null);
    setIsAdding(false);
    setError(null);
  };

  const handleCreate = async () => {
    if (!formData.title) return;
    setLoading(true);
    try {
      await createSection(journalId, formData);
      resetForm();
    } catch (err) {
      const error = err as Error;
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async () => {
    if (!editingId || !formData.title) return;
    setLoading(true);
    try {
      await updateSection(editingId, formData);
      resetForm();
    } catch (err) {
      const error = err as Error;
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Confirm removal of this editorial section? This may affect existing submissions.")) return;
    try {
      await deleteSection(id);
    } catch (err) {
      const error = err as Error;
      alert(error.message);
    }
  };

  const startEdit = (section: Section) => {
    setEditingId(section.id);
    setFormData({ title: section.title, abbrev: section.abbrev || "" });
    setIsAdding(false);
  };

  return (
    <div className="ojs-box bg-white overflow-hidden">
      <div className="ojs-box-header flex justify-between items-center bg-slate-50">
        <span>EDITORIAL SECTIONS</span>
        {!isAdding && !editingId && (
            <button 
                onClick={() => setIsAdding(true)}
                className="text-[10px] font-black text-[#007ab2] flex items-center gap-1 uppercase hover:underline"
            >
                <Plus className="w-3 h-3" /> Add Section
            </button>
        )}
      </div>

      <div className="divide-y divide-slate-100">
        {(isAdding || editingId) && (
            <div className="p-6 bg-slate-50 border-b border-slate-200">
                <div className="flex items-center gap-4">
                    <div className="flex-1 grid grid-cols-4 gap-4">
                        <div className="col-span-3">
                            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-1">Section Title</label>
                            <input 
                                autoFocus
                                className="ojs-input"
                                value={formData.title}
                                onChange={e => setFormData({ ...formData, title: e.target.value })}
                            />
                        </div>
                        <div>
                             <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-1">Abbrev</label>
                             <input 
                                className="ojs-input"
                                value={formData.abbrev}
                                onChange={e => setFormData({ ...formData, abbrev: e.target.value })}
                            />
                        </div>
                    </div>
                    <div className="flex gap-2 pt-5">
                        <button 
                            onClick={editingId ? handleUpdate : handleCreate}
                            disabled={loading}
                            className="ojs-btn ojs-btn-primary p-2 flex items-center justify-center min-w-[36px]"
                        >
                            <Check className="w-3.5 h-3.5" />
                        </button>
                        <button 
                            onClick={resetForm}
                            className="ojs-btn ojs-btn-secondary p-2 flex items-center justify-center min-w-[36px]"
                        >
                            <X className="w-3.5 h-3.5" />
                        </button>
                    </div>
                </div>
                {error && <div className="text-[10px] font-black uppercase text-red-600 mt-2 flex items-center gap-1"><AlertCircle className="w-3 h-3" /> {error}</div>}
            </div>
        )}

        {sections.map(section => (
            <div key={section.id} className="p-4 px-6 flex items-center justify-between hover:bg-slate-50 group border-l-2 border-l-transparent hover:border-l-[#007ab2] transition-all">
                <div className="flex items-center gap-6">
                    <span className="text-[10px] font-mono font-black text-slate-400 bg-white border border-slate-200 px-2 py-0.5 min-w-[40px] text-center uppercase tracking-tight">{section.abbrev || '---'}</span>
                    <span className="text-xs font-bold text-slate-700 uppercase tracking-tight">{section.title}</span>
                </div>
                <div className="flex gap-4 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => startEdit(section)} className="text-slate-400 hover:text-[#007ab2]">
                        <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => handleDelete(section.id)} className="text-slate-400 hover:text-red-600">
                        <Trash2 className="w-3.5 h-3.5" />
                    </button>
                </div>
            </div>
        ))}

        {sections.length === 0 && !isAdding && (
            <div className="p-12 text-center text-slate-400 text-[11px] font-bold uppercase tracking-widest italic">
                Defined sections will appear here.
            </div>
        )}
      </div>
    </div>
  );
}
