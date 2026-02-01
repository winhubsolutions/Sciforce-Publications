"use client";

import { useState } from "react";
import { updatePublicationMetadata } from "@/app/actions/publication-actions";
import { Globe } from "lucide-react";

interface TitleAbstractData {
  id: string;
  prefix?: string | null;
  title: string;
  subtitle?: string | null;
  abstract: string;
}

export default function PublicationTitleAbstractPanel({ submission, onUpdate }: { submission: TitleAbstractData, onUpdate: () => void }) {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  
  const [prefix, setPrefix] = useState(submission.prefix || "");
  const [title, setTitle] = useState(submission.title || "");
  const [subtitle, setSubtitle] = useState(submission.subtitle || "");
  const [abstract, setAbstract] = useState(submission.abstract || "");

  const handleSave = async () => {
    setLoading(true);
    setSuccess(false);
    
    try {
      const result = await updatePublicationMetadata(submission.id, {
        prefix,
        title,
        subtitle,
        abstract
      });

      if (result.success) {
        setSuccess(true);
        onUpdate();
        setTimeout(() => setSuccess(false), 3000);
      }
    } catch (err) {
      console.error(err);
      alert("Failed to save.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-10">
        <div className="space-y-8">
            {/* Prefix */}
            <div className="space-y-2">
                <div className="flex items-center gap-2">
                   <label className="text-[13px] font-bold text-[#333]">Prefix</label>
                   <span className="text-[11px] text-[#999] font-medium italic">(Examples: A, The)</span>
                   <Globe className="w-3.5 h-3.5 text-[#999]" />
                </div>
                <input 
                    type="text" 
                    value={prefix}
                    onChange={(e) => setPrefix(e.target.value)}
                    className="ojs-input max-w-[200px]"
                />
            </div>

            {/* Title */}
            <div className="space-y-2">
                <div className="flex items-center gap-2">
                   <label className="text-[13px] font-bold text-[#333]">Title <span className="text-red-600">*</span></label>
                   <Globe className="w-3.5 h-3.5 text-[#d0021b]" />
                </div>
                <input 
                    type="text" 
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="ojs-input w-full"
                    required
                />
            </div>

            {/* Subtitle */}
            <div className="space-y-2">
                <div className="flex items-center gap-2">
                   <label className="text-[13px] font-bold text-[#333]">Subtitle</label>
                   <Globe className="w-3.5 h-3.5 text-[#999]" />
                </div>
                <input 
                    type="text" 
                    value={subtitle}
                    onChange={(e) => setSubtitle(e.target.value)}
                    className="ojs-input w-full"
                />
                <p className="text-[11px] text-[#999] font-medium italic">
                    The subtitle will appear after a colon (:), following the main title.
                </p>
            </div>

            {/* Abstract */}
            <div className="space-y-2">
                <div className="flex items-center gap-2">
                   <label className="text-[13px] font-bold text-[#333]">Abstract <span className="text-red-600">*</span></label>
                   <Globe className="w-3.5 h-3.5 text-[#d0021b]" />
                </div>
                <div className="border border-[#ddd]">
                    {/* Fake Toolbar - OJS 3.3 Style */}
                    <div className="bg-[#f1f1f1] border-b border-[#ddd] p-1.5 flex gap-1">
                        <button className="px-2 py-0.5 hover:bg-white text-[11px] font-black border border-transparent hover:border-[#ddd] text-[#333]">B</button>
                        <button className="px-2 py-0.5 hover:bg-white text-[11px] font-black italic border border-transparent hover:border-[#ddd] text-[#333]">I</button>
                        <button className="px-2 py-0.5 hover:bg-white text-[11px] hover:border-[#ddd] text-[#333]">Link</button>
                    </div>
                    <textarea 
                        value={abstract}
                        onChange={(e) => setAbstract(e.target.value)}
                        className="w-full p-4 text-[13px] text-[#333] focus:outline-none min-h-[250px] leading-relaxed"
                        required
                    />
                </div>
            </div>

            {/* Save Actions */}
            <div className="pt-8 border-t border-[#eee] flex justify-between items-center">
                 <div>
                    {success && (
                       <span className="text-[#2d6a4f] text-[12px] font-black uppercase tracking-widest bg-[#eefae8] px-4 py-2 border border-[#d8f3dc]">
                          Changes Saved
                       </span>
                    )}
                 </div>
                 <button 
                    onClick={handleSave} 
                    disabled={loading}
                    className="ojs-btn ojs-btn-primary px-12"
                 >
                    {loading ? 'Saving...' : 'Save'}
                 </button>
            </div>
        </div>
    </div>
  );
}
