"use client";

import { useState } from "react";
import { CheckCircle2, HelpCircle, LucideIcon, Tag, BookOpen, Layers, Languages, ShieldCheck } from "lucide-react";
import { updatePublicationMetadata } from "@/app/actions/publication-actions";

interface MetadataFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  icon: LucideIcon;
  description?: string;
  placeholder?: string;
}

const MetadataField = ({ label, value, onChange, icon: Icon, description, placeholder }: MetadataFieldProps) => (
  <div className="space-y-2 group">
    <div className="flex items-center gap-2">
        <label className="block text-[13px] font-black text-slate-700 uppercase tracking-tight">{label}</label>
        <div className="group-hover:opacity-100 opacity-0 transition-opacity">
          <HelpCircle className="w-3.5 h-3.5 text-slate-400 cursor-help" />
        </div>
    </div>
    <div className="relative">
        <div className="absolute left-3 top-3">
             <Icon className="w-4 h-4 text-slate-400" />
        </div>
        <input 
            type="text" 
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="ojs-input w-full pl-10 focus:ring-2 focus:ring-[#007ab2]/10"
            placeholder={placeholder || `Enter ${label.toLowerCase()}...`}
        />
    </div>
    {description && <p className="text-[11px] text-slate-500 font-medium italic opacity-80">{description}</p>}
  </div>
);

export default function PublicationMetadataPanel({ submission, onUpdate }: { submission: any, onUpdate: () => void }) {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [keywords, setKeywords] = useState(submission.keywords?.join(", ") || "");
  const [subjects, setSubjects] = useState(submission.subjects?.join(", ") || "");
  const [disciplines, setDisciplines] = useState(submission.disciplines?.join(", ") || "");
  const [languages, setLanguages] = useState(submission.languages?.join(", ") || "");
  const [agencies, setAgencies] = useState(submission.agencies?.join(", ") || "");

  const handleSave = async () => {
    setLoading(true);
    setSuccess(false);

    try {
        const result = await updatePublicationMetadata(submission.id, {
            keywords,
            subjects,
            disciplines,
            languages,
            agencies
        });
        
        if (result.success) {
            setSuccess(true);
            onUpdate();
            setTimeout(() => setSuccess(false), 3000);
        }
    } catch (err) {
        console.error(err);
        alert("Failed to save metadata.");
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl pb-10">
         <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <MetadataField 
                label="Keywords" 
                value={keywords} 
                onChange={setKeywords} 
                icon={Tag} 
                description="Identify main topics of the article, separated by comma." 
                placeholder="e.g. artificial intelligence, machine learning"
            />
            
            <MetadataField 
                label="Subjects" 
                value={subjects} 
                onChange={setSubjects} 
                icon={BookOpen} 
                description="Topics, themes, or keywords that describe the submission." 
            />
         </div>

         <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <MetadataField 
                label="Disciplines" 
                value={disciplines} 
                onChange={setDisciplines} 
                icon={Layers} 
                description="Academic disciplines or sub-disciplines for this submission." 
            />

            <MetadataField 
                label="Languages" 
                value={languages} 
                onChange={setLanguages} 
                icon={Languages} 
                description="Language(s) of the submission (e.g. English, French)." 
            />
         </div>

         <MetadataField 
            label="Supporting Agencies" 
            value={agencies} 
            onChange={setAgencies} 
            icon={ShieldCheck} 
            description="Name of organizations that provided funding or support." 
            placeholder="e.g. National Science Foundation, Google Research"
         />

         <div className="pt-6 border-t border-slate-200 flex justify-end items-center gap-3">
              {success && (
                <span className="text-emerald-600 text-[13px] font-bold flex items-center gap-1 animate-in fade-in slide-in-from-right-2">
                    <CheckCircle2 className="w-4 h-4" />
                    Metadata updated successfully
                </span>
              )}
              <button 
                onClick={handleSave} 
                disabled={loading}
                className="ojs-btn ojs-btn-primary px-10 shadow-sm hover:shadow-md transition-all active:scale-95"
              >
                {loading ? 'Saving...' : 'Save Metadata'}
              </button>
         </div>
    </div>
  );
}
