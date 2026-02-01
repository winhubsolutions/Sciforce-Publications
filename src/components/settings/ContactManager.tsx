"use client";

import { useState } from "react";
import { updateJournalContact } from "@/app/actions/settings-actions";
import { AlertCircle, Globe } from "lucide-react";

interface ContactManagerProps {
  journal: {
    id: string;
    contactName: string | null;
    contactEmail: string | null;
    contactPhone: string | null;
    contactAffiliation: string | null;
    contactAddress: string | null;
    supportName: string | null;
    supportEmail: string | null;
    supportPhone: string | null;
  };
}

export default function ContactManager({ journal }: ContactManagerProps) {
  const [formData, setFormData] = useState({
    contactName: journal.contactName || "",
    contactEmail: journal.contactEmail || "",
    contactPhone: journal.contactPhone || "",
    contactAffiliation: journal.contactAffiliation || "",
    contactAddress: journal.contactAddress || "",
    supportName: journal.supportName || "",
    supportEmail: journal.supportEmail || "",
    supportPhone: journal.supportPhone || ""
  });
  
  const [activeTab, setActiveTab] = useState("English");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    try {
      await updateJournalContact(journal.id, formData);
      setMessage({ type: 'success', text: 'Contact details updated successfully.' });
    } catch (err) {
      const error = err as Error;
      setMessage({ type: 'error', text: error.message || 'Error updating contact details.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white border border-slate-200 shadow-sm rounded-sm">
        {/* Tabs Header */}
        <div className="flex justify-end border-b border-slate-200 bg-slate-50 px-4 pt-2 mb-8">
            {['Spanish', 'French', 'Portuguese', 'English'].map(lang => (
                <button 
                key={lang}
                onClick={() => setActiveTab(lang)}
                className={`px-4 py-1.5 text-xs font-bold uppercase transition-colors ${activeTab === lang ? 'bg-white text-slate-800 border border-slate-200 border-b-white -mb-px rounded-t-sm' : 'text-slate-500 hover:text-slate-700'}`}
                >
                {lang}
                </button>
            ))}
        </div>

      <form onSubmit={handleSubmit} className="px-8 pb-8 space-y-12 max-w-4xl mx-auto">
        {message && (
            <div className={`p-4 text-[11px] font-black uppercase tracking-widest flex items-center gap-3 border ${message.type === 'success' ? 'bg-emerald-50 text-emerald-800 border-emerald-100' : 'bg-red-50 text-red-800 border-red-100'}`}>
                {message.type === 'error' && <AlertCircle className="w-3.5 h-3.5" />}
                {message.text}
            </div>
        )}

        {/* Principal Contact */}
        <section className="grid grid-cols-12 gap-8">
            <div className="col-span-4">
                <h3 className="text-sm font-bold text-slate-800 mb-2">Principal Contact</h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                    Enter contact details, typically for a principal editorship, managing editorship, or administrative staff position, which can be displayed on your publicly accessible website.
                </p>
            </div>
            <div className="col-span-8 space-y-6">
                <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-600">Name <span className="text-red-600">*</span></label>
                    <div className="relative">
                        <input 
                            type="text" 
                            className="ojs-input"
                            value={formData.contactName}
                            onChange={e => setFormData({ ...formData, contactName: e.target.value })}
                            required
                        />
                         {/* Placeholder for localized icon if strictly following masthead */}
                    </div>
                </div>

                <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-600">Email <span className="text-red-600">*</span></label>
                    <input 
                        type="email" 
                        className="ojs-input"
                        value={formData.contactEmail}
                        onChange={e => setFormData({ ...formData, contactEmail: e.target.value })}
                        required
                    />
                </div>

                <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-600">Phone</label>
                    <input 
                        type="tel" 
                        className="ojs-input"
                        value={formData.contactPhone}
                        onChange={e => setFormData({ ...formData, contactPhone: e.target.value })}
                    />
                </div>

                <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-600">Affiliation</label>
                    <div className="relative">
                        <input 
                            type="text" 
                            className="ojs-input pl-8"
                            value={formData.contactAffiliation}
                            onChange={e => setFormData({ ...formData, contactAffiliation: e.target.value })}
                        />
                        <Globe className="w-3.5 h-3.5 text-pink-600 absolute left-2.5 top-3" />
                    </div>
                </div>

                <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-600">Mailing Address</label>
                    <div className="relative">
                        <textarea 
                            className="ojs-input min-h-[100px] resize-y"
                            value={formData.contactAddress}
                            onChange={e => setFormData({ ...formData, contactAddress: e.target.value })}
                        />
                    </div>
                </div>
            </div>
        </section>

        <hr className="border-slate-100" />

        {/* Technical Support Contact */}
        <section className="grid grid-cols-12 gap-8">
            <div className="col-span-4">
                <h3 className="text-sm font-bold text-slate-800 mb-2">Technical Support Contact</h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                    A contact person who can assist editors, authors and reviewers with any problems they have submitting, editing, reviewing or publishing material.
                </p>
            </div>
            <div className="col-span-8 space-y-6">
                <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-600">Name <span className="text-red-600">*</span></label>
                    <input 
                        type="text" 
                        className="ojs-input"
                        value={formData.supportName}
                        onChange={e => setFormData({ ...formData, supportName: e.target.value })}
                        required
                    />
                </div>

                <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-600">Email <span className="text-red-600">*</span></label>
                    <input 
                        type="email" 
                        className="ojs-input"
                        value={formData.supportEmail}
                        onChange={e => setFormData({ ...formData, supportEmail: e.target.value })}
                        required
                    />
                </div>

                <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-600">Phone</label>
                    <input 
                        type="tel" 
                        className="ojs-input"
                        value={formData.supportPhone}
                        onChange={e => setFormData({ ...formData, supportPhone: e.target.value })}
                    />
                </div>
            </div>
        </section>

        <div className="pt-6 border-t border-slate-100 flex justify-end">
            <button 
                type="submit"
                disabled={loading}
                className="ojs-btn ojs-btn-primary flex items-center gap-2 px-6"
            >
                {loading ? "Saving..." : "Save"}
            </button>
        </div>
      </form>
    </div>
  );
}
