"use client";

import { useState } from "react";
import { updateJournalMasthead } from "@/app/actions/settings-actions";
import { Save, AlertCircle, Globe, Bold, Italic as ItalicIcon, Link as LinkIcon, Image as ImageIcon, List } from "lucide-react";

interface MastheadManagerProps {
  journal: {
    id: string;
    name: string;
    description: string | null;
    issn: string | null;
    publisher: string | null;
    // New fields might be null initially
    initials?: string | null;
    abbreviation?: string | null;
    country?: string | null;
    url?: string | null;
    onlineIssn?: string | null;
    printIssn?: string | null;
    journalSummary?: string | null;
    editorialTeam?: string | null;
  };
}

export default function MastheadManager({ journal }: MastheadManagerProps) {
  const [formData, setFormData] = useState({
    name: journal.name,
    initials: journal.initials || "",
    abbreviation: journal.abbreviation || "",
    country: journal.country || "Indonesia", // Defaulting to Indonesian as per screenshot for demo, or change to US
    publisher: journal.publisher || "",
    url: journal.url || "",
    onlineIssn: journal.onlineIssn || "",
    printIssn: journal.printIssn || "",
    journalSummary: journal.journalSummary || "",
    editorialTeam: journal.editorialTeam || "",
    description: journal.description || ""
  });
  
  const [activeTab, setActiveTab] = useState("English");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    try {
      await updateJournalMasthead(journal.id, {
          ...formData,
          issn: formData.onlineIssn // Backwards compatibility if needed, or just send empty string
      });
      setMessage({ type: 'success', text: 'Journal masthead updated successfully.' });
    } catch (err) {
      const error = err as Error;
      setMessage({ type: 'error', text: error.message || 'Error synchronization failed.' });
    } finally {
      setLoading(false);
    }
  };

  const RichTextToolbar = () => (
    <div className="flex items-center gap-1 p-1 border-b border-slate-200 bg-slate-50">
        <button type="button" className="p-1 hover:bg-slate-200 rounded"><Bold className="w-3.5 h-3.5 text-slate-600" /></button>
        <button type="button" className="p-1 hover:bg-slate-200 rounded"><ItalicIcon className="w-3.5 h-3.5 text-slate-600" /></button>
        <button type="button" className="p-1 hover:bg-slate-200 rounded"><sup className="text-xs font-bold text-slate-600">x²</sup></button>
        <button type="button" className="p-1 hover:bg-slate-200 rounded"><sub className="text-xs font-bold text-slate-600">x₂</sub></button>
        <div className="w-px h-4 bg-slate-300 mx-1"></div>
        <button type="button" className="p-1 hover:bg-slate-200 rounded"><LinkIcon className="w-3.5 h-3.5 text-slate-600" /></button>
        <button type="button" className="p-1 hover:bg-slate-200 rounded"><ImageIcon className="w-3.5 h-3.5 text-slate-600" /></button>
        <div className="w-px h-4 bg-slate-300 mx-1"></div>
        <button type="button" className="p-1 hover:bg-slate-200 rounded"><List className="w-3.5 h-3.5 text-slate-600" /></button>
    </div>
  );

  return (
    <div className="bg-white border border-slate-200 shadow-sm rounded-sm">
        {/* Tabs Header */}
        <div className="flex justify-end border-b border-slate-200 bg-slate-50 px-4 pt-2">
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

      <form onSubmit={handleSubmit} className="p-8 space-y-12 max-w-4xl mx-auto">
        {message && (
            <div className={`p-4 text-[11px] font-black uppercase tracking-widest flex items-center gap-3 border ${message.type === 'success' ? 'bg-emerald-50 text-emerald-800 border-emerald-100' : 'bg-red-50 text-red-800 border-red-100'}`}>
                {message.type === 'error' && <AlertCircle className="w-3.5 h-3.5" />}
                {message.text}
            </div>
        )}

        {/* Journal Identity */}
        <section className="grid grid-cols-12 gap-8">
            <div className="col-span-4">
                <h3 className="text-sm font-bold text-slate-800">Journal Identity</h3>
            </div>
            <div className="col-span-8 space-y-6">
                <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-600">Journal title <span className="text-red-600">*</span></label>
                    <div className="relative">
                        <input 
                            type="text" 
                            className="ojs-input pl-8"
                            value={formData.name}
                            onChange={e => setFormData({ ...formData, name: e.target.value })}
                        />
                        <Globe className="w-3.5 h-3.5 text-pink-600 absolute left-2.5 top-3" />
                    </div>
                </div>

                <div className="w-48 space-y-1">
                    <label className="text-[11px] font-bold text-slate-600">Journal initials <span className="text-red-600">*</span></label>
                    <div className="relative">
                        <input 
                            type="text" 
                            className="ojs-input pl-8"
                            value={formData.initials}
                            onChange={e => setFormData({ ...formData, initials: e.target.value })}
                        />
                        <Globe className="w-3.5 h-3.5 text-pink-600 absolute left-2.5 top-3" />
                    </div>
                </div>

                <div className="w-64 space-y-1">
                    <label className="text-[11px] font-bold text-slate-600">Journal Abbreviation</label>
                    <div className="relative">
                        <input 
                            type="text" 
                            className="ojs-input pl-8"
                            value={formData.abbreviation}
                            onChange={e => setFormData({ ...formData, abbreviation: e.target.value })}
                        />
                        <Globe className="w-3.5 h-3.5 text-pink-600 absolute left-2.5 top-3" />
                    </div>
                </div>
            </div>
        </section>

        <hr className="border-slate-100" />

        {/* Publishing Details */}
        <section className="grid grid-cols-12 gap-8">
            <div className="col-span-4 space-y-2">
                <h3 className="text-sm font-bold text-slate-800">Publishing Details</h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                    These details may be included in metadata provided to third-party archival bodies.
                </p>
            </div>
            <div className="col-span-8 space-y-6">
                <div className="max-w-xs space-y-1">
                    <label className="text-[11px] font-bold text-slate-600">Country <span className="text-red-600">*</span></label>
                     <p className="text-[10px] text-slate-500">Select the country where this journal is located, or the country of the mailing address for the journal or publisher.</p>
                    <select 
                        className="ojs-input font-bold"
                        value={formData.country}
                        onChange={e => setFormData({ ...formData, country: e.target.value })}
                    >
                        <option value="Indonesia">Indonesia</option>
                        <option value="United States">United States</option>
                        <option value="United Kingdom">United Kingdom</option>
                        <option value="Canada">Canada</option>
                    </select>
                </div>

                <div className="max-w-md space-y-1">
                    <label className="text-[11px] font-bold text-slate-600">Publisher</label>
                    <input 
                        type="text" 
                        className="ojs-input"
                        value={formData.publisher}
                        onChange={e => setFormData({ ...formData, publisher: e.target.value })}
                    />
                </div>

                <div className="max-w-md space-y-1">
                    <label className="text-[11px] font-bold text-slate-600">URL</label>
                    <input 
                        type="text" 
                        className="ojs-input"
                        value={formData.url}
                        onChange={e => setFormData({ ...formData, url: e.target.value })}
                    />
                </div>

                <div className="max-w-[200px] space-y-1">
                    <label className="text-[11px] font-bold text-slate-600">Online ISSN</label>
                    <input 
                        type="text" 
                        className="ojs-input"
                        value={formData.onlineIssn}
                        onChange={e => setFormData({ ...formData, onlineIssn: e.target.value })}
                    />
                </div>

                <div className="max-w-[200px] space-y-1">
                    <label className="text-[11px] font-bold text-slate-600">Print ISSN</label>
                    <input 
                        type="text" 
                        className="ojs-input"
                        value={formData.printIssn}
                        onChange={e => setFormData({ ...formData, printIssn: e.target.value })}
                    />
                </div>
            </div>
        </section>

        <hr className="border-slate-100" />

        {/* Key Information */}
        <section className="grid grid-cols-12 gap-8">
            <div className="col-span-4 space-y-2">
                <h3 className="text-sm font-bold text-slate-800">Key Information</h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                    Provide a brief description of your journal and identify editors, managing directors and other members of your editorial team.
                </p>
            </div>
            <div className="col-span-8 space-y-6">
                <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-600">Journal Summary</label>
                    <div className="border border-slate-300 rounded-sm">
                        <RichTextToolbar />
                        <textarea 
                            className="w-full p-4 h-24 outline-none resize-none text-sm text-slate-600"
                            value={formData.journalSummary}
                            onChange={e => setFormData({ ...formData, journalSummary: e.target.value })}
                        />
                        <div className="bg-slate-50 border-t border-slate-200 p-1 flex justify-start">
                            <Globe className="w-3.5 h-3.5 text-pink-600 ml-1" />
                        </div>
                    </div>
                </div>

                <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-600">Editorial Team</label>
                    <div className="border border-slate-300 rounded-sm">
                        <RichTextToolbar />
                        <textarea 
                            className="w-full p-4 h-32 outline-none resize-y text-sm text-slate-600"
                            value={formData.editorialTeam}
                            onChange={e => setFormData({ ...formData, editorialTeam: e.target.value })}
                        />
                        <div className="bg-slate-50 border-t border-slate-200 p-1 flex justify-start">
                             <Globe className="w-3.5 h-3.5 text-pink-600 ml-1" />
                        </div>
                    </div>
                </div>
            </div>
        </section>

        <hr className="border-slate-100" />

        {/* Description */}
        <section className="grid grid-cols-12 gap-8">
            <div className="col-span-4 space-y-2">
                <h3 className="text-sm font-bold text-slate-800">Description</h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                    Include any information about your journal which may be of interest to readers, authors or reviewers. This could include your open access policy, the focus and scope of the journal, copyright notice, sponsorship disclosure, history of the journal, a privacy statement, and inclusion in any LOCKSS or CLOCKSS archival system.
                </p>
            </div>
            <div className="col-span-8 space-y-6">
                 <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-600">About the Journal</label>
                    <div className="border border-slate-300 rounded-sm">
                        <RichTextToolbar />
                        <textarea 
                            className="w-full p-4 h-64 outline-none resize-y text-sm text-slate-600 font-serif leading-relaxed"
                            value={formData.description}
                            onChange={e => setFormData({ ...formData, description: e.target.value })}
                        />
                        <div className="bg-slate-50 border-t border-slate-200 p-1 flex justify-start">
                            <Globe className="w-3.5 h-3.5 text-pink-600 ml-1" />
                        </div>
                    </div>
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
