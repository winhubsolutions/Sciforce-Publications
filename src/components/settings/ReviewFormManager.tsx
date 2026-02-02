"use client";

import { useState, useEffect, useCallback } from "react";
import { Plus, Trash2, Loader2, GripVertical, AlignLeft, CircleDot, Hash, Settings2 } from "lucide-react";
import { getReviewForms, createReviewForm, deleteReviewForm, addFormElement, deleteFormElement } from "@/app/actions/review-form-actions";

interface ReviewForm {
    id: string;
    title: string;
    description: string;
    isActive: boolean;
    elements: any[];
}

export default function ReviewFormManager({ journalId }: { journalId: string }) {
    const [forms, setForms] = useState<ReviewForm[]>([]);
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [isCreating, setIsCreating] = useState(false);
    const [isAddingElement, setIsAddingElement] = useState(false);

    /* eslint-disable @typescript-eslint/no-explicit-any */

    // New Form / Element State
    const [newTitle, setNewTitle] = useState("");
    const [newElementType, setNewElementType] = useState("TEXTAREA");
    const [newQuestion, setNewQuestion] = useState("");
    const [newOptions, setNewOptions] = useState("");

    const loadForms = useCallback(async () => {
        setLoading(true);
        try {
            const data = await getReviewForms(journalId);
            setForms(data);
            if (data.length > 0 && !selectedId) setSelectedId(data[0].id);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    }, [journalId, selectedId]);

    useEffect(() => {
        loadForms();
    }, [loadForms]);


    const handleCreateForm = async () => {
        if (!newTitle.trim()) return;
        setSaving(true);
        try {
            const form = await createReviewForm(journalId, { title: newTitle });
            await loadForms();
            setSelectedId(form.id);
            setIsCreating(false);
            setNewTitle("");
        } catch (err) {
            console.error(err);
        } finally {
            setSaving(false);
        }
    };

    const handleAddElement = async () => {
        if (!selectedId || !newQuestion.trim()) return;
        setSaving(true);
        try {
            await addFormElement(selectedId, {
                type: newElementType,
                question: newQuestion,
                options: newOptions,
                order: selectedForm?.elements.length || 0
            });
            await loadForms();
            setIsAddingElement(false);
            setNewQuestion("");
            setNewOptions("");
        } catch (err) {
            console.error(err);
        } finally {
            setSaving(false);
        }
    };

    const handleDeleteElement = async (id: string) => {
        if (!confirm("Remove this question from the form?")) return;
        try {
            await deleteFormElement(id);
            await loadForms();
        } catch (err) {
            console.error(err);
        }
    };

    const selectedForm = forms.find(f => f.id === selectedId);

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center p-20">
                <Loader2 className="w-8 h-8 text-[#007ab2] animate-spin" />
            </div>
        );
    }

    return (
        <div className="flex flex-col md:flex-row h-[600px] bg-white border border-slate-200 rounded-md overflow-hidden">
            {/* Sidebar - Forms List */}
            <div className="w-full md:w-64 border-r border-slate-100 flex flex-col bg-slate-50/50">
                <div className="p-4 bg-white border-b border-slate-100 flex justify-between items-center">
                    <span className="text-[10px] font-black uppercase text-slate-400">Review Forms</span>
                    <button onClick={() => setIsCreating(true)} className="p-1 hover:text-[#007ab2] transition-colors"><Plus className="w-4 h-4" /></button>
                </div>
                <div className="flex-1 overflow-y-auto">
                    {forms.map(f => (
                        <button
                            key={f.id}
                            onClick={() => setSelectedId(f.id)}
                            className={`w-full text-left p-4 border-b border-slate-100 transition-all ${selectedId === f.id ? 'bg-white shadow-sm ring-1 ring-inset ring-slate-100' : 'hover:bg-slate-100/50'}`}
                        >
                            <div className="text-[11px] font-black text-slate-800 uppercase line-clamp-1">{f.title}</div>
                            <div className="text-[9px] font-bold text-slate-400 mt-1">{f.elements.length} Questions</div>
                        </button>
                    ))}
                </div>
            </div>

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col bg-white overflow-hidden">
                {isCreating ? (
                    <div className="p-12 space-y-6 animate-in fade-in slide-in-from-bottom-2">
                        <h2 className="text-sm font-black uppercase tracking-widest text-[#1a2b3c]">Create New Review Form</h2>
                        <div className="space-y-4 max-w-md">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase">Form Title</label>
                                <input 
                                    className="ojs-input" 
                                    value={newTitle} 
                                    onChange={e => setNewTitle(e.target.value)}
                                    placeholder="e.g. Standard Peer Review Form"
                                />
                            </div>
                            <div className="flex gap-2">
                                <button onClick={() => setIsCreating(false)} className="ojs-btn ojs-btn-secondary px-6">Cancel</button>
                                <button onClick={handleCreateForm} className="ojs-btn ojs-btn-primary px-8">Save Form</button>
                            </div>
                        </div>
                    </div>
                ) : selectedForm ? (
                    <>
                        <div className="px-8 py-5 border-b border-slate-50 flex justify-between items-center bg-white">
                            <div>
                                <h2 className="text-sm font-black uppercase tracking-widest text-[#1a2b3c]">{selectedForm.title}</h2>
                                <p className="text-[10px] font-bold text-[#007ab2] mt-0.5 uppercase tracking-tighter">Form Configuration & Questions</p>
                            </div>
                            <div className="flex gap-2">
                                <button onClick={() => setIsAddingElement(true)} className="ojs-btn ojs-btn-secondary flex items-center gap-2 py-1.5 px-4 text-[10px]">
                                    <Plus className="w-3.5 h-3.5" /> ADD QUESTION
                                </button>
                                <button onClick={() => deleteReviewForm(selectedForm.id).then(loadForms)} className="p-2 text-slate-300 hover:text-red-500"><Trash2 className="w-4 h-4" /></button>
                            </div>
                        </div>

                        <div className="flex-1 overflow-y-auto p-8 bg-[#fdfdfd]">
                            {isAddingElement && (
                                <div className="mb-8 p-6 bg-slate-50 border border-slate-200 rounded-sm space-y-4 animate-in fade-in slide-in-from-top-2">
                                    <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-500">New Form Element</h4>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2 col-span-2">
                                            <label className="text-[9px] font-black uppercase text-slate-400">Question Text</label>
                                            <input className="ojs-input" value={newQuestion} onChange={e => setNewQuestion(e.target.value)} placeholder="Enter the prompt for the reviewer..." />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[9px] font-black uppercase text-slate-400">Input Type</label>
                                            <select className="ojs-input py-1.5" value={newElementType} onChange={e => setNewElementType(e.target.value)}>
                                                <option value="TEXTAREA">Long Answer (Textarea)</option>
                                                <option value="TEXT">Short Answer (Text)</option>
                                                <option value="RADIO">Single Choice (Radio Buttons)</option>
                                                <option value="CHECKBOX">Multiple Choice (Checkboxes)</option>
                                                <option value="SCALE">Likert Scale (1-5)</option>
                                            </select>
                                        </div>
                                        {(newElementType === 'RADIO' || newElementType === 'CHECKBOX') && (
                                            <div className="space-y-2">
                                                <label className="text-[9px] font-black uppercase text-slate-400">Options (Semi-colon separated)</label>
                                                <input className="ojs-input" value={newOptions} onChange={e => setNewOptions(e.target.value)} placeholder="Option A; Option B; Option C" />
                                            </div>
                                        )}
                                    </div>
                                    <div className="flex gap-2 pt-2">
                                        <button onClick={() => setIsAddingElement(false)} className="text-[10px] font-black uppercase tracking-widest text-slate-400 px-4">Cancel</button>
                                        <button onClick={handleAddElement} className="ojs-btn ojs-btn-primary px-6 py-2 text-[10px]">SAVE QUESTION</button>
                                    </div>
                                </div>
                            )}

                            <div className="space-y-4">
                                {selectedForm.elements.length === 0 ? (
                                    <div className="text-center py-20 border-2 border-dashed border-slate-100 rounded-lg">
                                        <p className="text-slate-300 font-bold italic text-sm">No questions added yet. Every great review starts with a prompt.</p>
                                    </div>
                                ) : (
                                    selectedForm.elements.map((el, i) => (
                                        <div key={el.id} className="group bg-white border border-slate-100 p-5 rounded-md shadow-sm flex gap-4 transition-all hover:border-[#007ab2]/30">
                                            <div className="shrink-0 flex flex-col items-center">
                                                <div className="w-8 h-8 rounded bg-slate-50 flex items-center justify-center text-[11px] font-black text-slate-400">{i+1}</div>
                                                <GripVertical className="w-4 h-4 text-slate-200 mt-2 cursor-move" />
                                            </div>
                                            <div className="flex-1">
                                                <div className="flex justify-between items-start">
                                                    <div className="text-[13px] font-bold text-slate-800">{el.question}</div>
                                                    <button onClick={() => handleDeleteElement(el.id)} className="p-1 text-slate-200 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                                                        <Trash2 className="w-3.5 h-3.5" />
                                                    </button>
                                                </div>
                                                <div className="flex items-center gap-3 mt-3">
                                                    <div className="flex items-center gap-1.5 px-2 py-0.5 bg-slate-50 border border-slate-100 rounded text-[9px] font-black uppercase text-slate-500 tracking-wider">
                                                        {el.type === 'TEXTAREA' && <AlignLeft className="w-3 h-3 text-[#007ab2]" />}
                                                        {el.type === 'RADIO' && <CircleDot className="w-3 h-3 text-[#007ab2]" />}
                                                        {el.type === 'SCALE' && <Hash className="w-3 h-3 text-[#007ab2]" />}
                                                        {el.type}
                                                    </div>
                                                    {el.isRequired && <span className="text-[9px] font-black text-amber-600 uppercase tracking-widest bg-amber-50 px-2 py-0.5 rounded border border-amber-100">Required</span>}
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center p-20 text-center">
                        <Settings2 className="w-12 h-12 text-slate-200 mb-4" />
                        <h4 className="text-slate-800 font-black uppercase tracking-widest text-[11px] mb-1">No Form Selected</h4>
                        <p className="text-slate-400 text-xs font-bold italic">Select an existing form or create a new one to begin.</p>
                    </div>
                )}
            </div>
        </div>
    );
}
