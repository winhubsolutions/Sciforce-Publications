"use client";

import { useState } from "react";
import { Globe, CheckCircle2, HelpCircle } from "lucide-react";
import { updatePublicationMetadata } from "@/app/actions/publication-actions";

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

  const MetadataField = ({ label, value, onChange, icon: Icon, description }: any) => (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
          <label className="block text-[14px] font-bold text-slate-700">{label}</label>
          <HelpCircle className="w-4 h-4 text-slate-400" />
      </div>
      <div className="flex gap-2">
          <div className="pt-2">
               <Icon className="w-4 h-4 text-slate-400" />
          </div>
          <input 
              type="text" 
              value={value}
              onChange={(onChange)}
              className="ojs-input w-full"
              placeholder={`Enter ${label.toLowerCase()}...`}
          />
      </div>
      {description && <p className="text-[11px] text-slate-500">{description}</p>}
    </div>
  );

  return (
    <div className="space-y-8 max-w-4xl pb-10">
         <MetadataField 
            label="Keywords" 
            value={keywords} 
            onChange={(val: string) => setKeywords(val)} 
            icon={Globe} 
            description="Separated by comma." 
         />
         
         <MetadataField 
            label="Subjects" 
            value={subjects} 
            onChange={(val: string) => setSubjects(val)} 
            icon={Globe} 
            description="Topics, themes, or keywords that describe the submission." 
         />

         <MetadataField 
            label="Disciplines" 
            value={disciplines} 
            onChange={(val: string) => setDisciplines(val)} 
            icon={Globe} 
            description="Academic disciplines or sub-disciplines for this submission." 
         />

         <MetadataField 
            label="Languages" 
            value={languages} 
            onChange={(val: string) => setLanguages(val)} 
            icon={Globe} 
            description="Language(s) of the submission (e.g. English, French)." 
         />

         <MetadataField 
            label="Supporting Agencies" 
            value={agencies} 
            onChange={(val: string) => setAgencies(val)} 
            icon={Globe} 
            description="Name of organizations that provided funding or support." 
         />

         <div className="pt-6 border-t border-slate-200 flex justify-end items-center gap-3">
             {success && (
                <span className="text-emerald-600 text-[13px] font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4" />
                    Changes saved successfully
                </span>
             )}
             <button 
                onClick={handleSave} 
                disabled={loading}
                className="ojs-btn ojs-btn-primary px-10"
             >
                {loading ? 'Saving...' : 'Save'}
              </button>
         </div>
    </div>
  );
}
