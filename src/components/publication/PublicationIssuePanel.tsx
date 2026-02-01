"use client";

import { useState } from "react";
import { format } from "date-fns";
import { Globe, Upload, CheckCircle2 } from "lucide-react";
import { updatePublicationMetadata, unscheduleSubmission } from "@/app/actions/publication-actions";
import { uploadIssueGalley } from "@/app/actions/upload-actions";

// Types matching the OJS structure we expect
interface Issue {
  id: string;
  volume: { number: number; year: number } | null;
  number: number;
  year: number;
  title?: string | null;
  datePublished: Date | null;
}

interface Section {
  id: string;
  title: string;
}

interface PublicationData {
  id: string;
  issueId?: string | null;
  sectionId?: string | null;
  pages?: string | null;
  urlPath?: string | null;
  datePublished?: Date | null;
  coverImage?: string | null;
  coverImageAltText?: string | null;
  status: string;
}

interface PublicationIssuePanelProps {
  submission: PublicationData;
  issues: Issue[];
  sections: Section[];
  onUpdate: () => void;
}

export default function PublicationIssuePanel({ submission, issues, sections, onUpdate }: PublicationIssuePanelProps) {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  
  // Form State
  const [issueId, setIssueId] = useState(submission.issueId || "");
  const [sectionId, setSectionId] = useState(submission.sectionId || "");
  const [pages, setPages] = useState(submission.pages || "");
  const [urlPath, setUrlPath] = useState(submission.urlPath || "");
  const [datePublished, setDatePublished] = useState(
    submission.datePublished ? format(new Date(submission.datePublished), "yyyy-MM-dd") : ""
  );
  const [coverImage, setCoverImage] = useState(submission.coverImage || "");
  const [coverImageAlt, setCoverImageAlt] = useState(submission.coverImageAltText || "");

  // Derived State
  const selectedIssue = issues.find(i => i.id === issueId);
  const isScheduled = !!issueId;

  const handleSave = async () => {
    setLoading(true);
    setSuccess(false);
    
    try {
      const result = await updatePublicationMetadata(submission.id, {
        issueId: issueId || null,
        sectionId,
        pages,
        urlPath,
        datePublished: datePublished || undefined,
        coverImage,
        coverImageAltText: coverImageAlt,
        status: issueId ? "SCHEDULED" : "UNSCHEDULED" // Logic simplified for demo
      });

      if (result.success) {
        setSuccess(true);
        onUpdate();
        setTimeout(() => setSuccess(false), 3000);
      } else {
        alert("Failed to save publication details.");
      }
    } catch (err) {
      console.error(err);
      alert("An error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const handleUnschedule = async () => {
    if (!confirm("Are you sure you want to unschedule this article?")) return;
    setLoading(true);
    try {
      const result = await unscheduleSubmission(submission.id);
      if (result.success) {
        setIssueId("");
        onUpdate();
      }
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    try {
        // Reusing the issue galley upload for now as it provides public URLs
        const url = await uploadIssueGalley(formData);
        setCoverImage(url);
    } catch {
        alert("Failed to upload image");
    }
  };

  return (
    <div className="space-y-8 max-w-4xl">
      {/* status bar */}
      <div className="flex items-center justify-between bg-slate-50 p-4 border border-slate-200 rounded-sm">
        <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-slate-700">Status:</span>
            <span className={`text-xs px-2 py-0.5 rounded font-bold uppercase ${isScheduled ? 'bg-sky-100 text-sky-700' : 'bg-slate-200 text-slate-600'}`}>
                {isScheduled ? 'Scheduled' : 'Unscheduled'}
            </span>
        </div>
        <div className="flex gap-2">
            <button 
                onClick={() => window.open(`/article/view/${submission.id}`, "_blank")}
                className="ojs-btn ojs-btn-secondary text-xs"
            >
                Preview
            </button>
            {isScheduled && (
                <button onClick={handleUnschedule} className="ojs-btn text-red-600 hover:text-red-700 hover:bg-red-50 text-xs border-red-200">
                    Unschedule
                </button>
            )}
        </div>
      </div>

      {/* Form Fields */}
      <div className="space-y-6">
        {/* Issue Selection */}
        <div className="space-y-2">
            <label className="block text-sm font-bold text-slate-700">Issue</label>
            <div className="flex gap-2">
                {isScheduled ? (
                    <div className="flex-1 flex items-center justify-between p-3 bg-white border border-slate-300 rounded-sm">
                        <span className="text-sm text-sky-700 font-medium hover:underline cursor-pointer">
                            {selectedIssue ? `Vol ${selectedIssue.volume?.number || selectedIssue.year} No ${selectedIssue.number} (${selectedIssue.year})` : 'Selected Issue'}
                        </span>
                        <button onClick={handleUnschedule} className="text-xs font-bold text-red-600 hover:underline">Unschedule</button>
                    </div>
                ) : (
                    <select 
                        value={issueId} 
                        onChange={(e) => setIssueId(e.target.value)}
                        className="flex-1 ojs-input"
                    >
                        <option value="">Select an Issue...</option>
                        {issues.map(issue => (
                            <option key={issue.id} value={issue.id}>
                                Vol {issue.volume?.number || issue.year} No {issue.number} ({issue.year}) {issue.title ? `- ${issue.title}` : ''}
                            </option>
                        ))}
                    </select>
                )}
            </div>
            <p className="text-[11px] text-slate-500">Schedule this for publication in a specific issue.</p>
        </div>

        {/* Section */}
        <div className="space-y-2">
            <label className="block text-sm font-bold text-slate-700">Section</label>
            <select 
                value={sectionId} 
                onChange={(e) => setSectionId(e.target.value)}
                className="ojs-input w-full md:w-1/2"
            >
                <option value="">Select Section...</option>
                {sections.map(section => (
                    <option key={section.id} value={section.id}>{section.title}</option>
                ))}
            </select>
        </div>

        {/* Cover Image */}
        <div className="space-y-2">
            <label className="block text-sm font-bold text-slate-700">Cover Image</label>
            <div className="border border-slate-300 rounded-sm p-4 bg-white">
                <div className="flex items-start gap-4">
                    {coverImage ? (
                        <div className="relative group">
                            <img src={coverImage} alt="Cover Preview" className="w-32 h-20 object-cover border border-slate-200" />
                            <div className="mt-2 text-xs text-red-600 cursor-pointer hover:underline" onClick={() => setCoverImage("")}>Remove</div>
                        </div>
                    ) : (
                        <div className="w-32 h-20 bg-slate-100 flex items-center justify-center border border-slate-200 text-slate-400">
                            <Upload className="w-6 h-6" />
                        </div>
                    )}
                    
                    <div className="flex-1 space-y-3">
                         {!coverImage && (
                             <div>
                                <input type="file" id="cover-upload" className="hidden" onChange={handleImageUpload} accept="image/*" />
                                <label htmlFor="cover-upload" className="ojs-btn ojs-btn-secondary text-xs cursor-pointer">Upload File</label>
                             </div>
                         )}
                         
                         <div>
                             <label className="block text-xs font-bold text-slate-600 mb-1">Alternate text</label>
                             <textarea 
                                value={coverImageAlt}
                                onChange={(e) => setCoverImageAlt(e.target.value)}
                                className="ojs-input w-full text-xs h-16"
                                placeholder="Describe this image for visitors viewing the site in a text-only browser..."
                             />
                             <Globe className="inline w-3 h-3 text-pink-600 mr-1" />
                         </div>
                    </div>
                </div>
            </div>
        </div>

        {/* Pages */}
        <div className="space-y-2">
            <label className="block text-sm font-bold text-slate-700">Pages</label>
            <input 
                type="text" 
                value={pages} 
                onChange={(e) => setPages(e.target.value)}
                className="ojs-input w-full md:w-1/4"
                placeholder="e.g. 5-12"
            />
        </div>

        {/* URL Path */}
        <div className="space-y-2">
            <label className="block text-sm font-bold text-slate-700">URL Path</label>
            <p className="text-[11px] text-slate-500 mb-1">An optional path to use in the URL instead of the ID.</p>
            <input 
                type="text" 
                value={urlPath} 
                onChange={(e) => setUrlPath(e.target.value)}
                className="ojs-input w-full md:w-1/2"
            />
        </div>

        {/* Date Published */}
        <div className="space-y-2">
            <label className="block text-sm font-bold text-slate-700">Date Published</label>
            <p className="text-[11px] text-slate-500 mb-1">
                The publication date will be set automatically when the issue is published. Do not enter a publication date unless the article was previously published elsewhere and you need to backdate it.
            </p>
            <input 
                type="date" 
                value={datePublished} 
                onChange={(e) => setDatePublished(e.target.value)}
                className="ojs-input w-full md:w-1/3"
            />
        </div>

        {/* Save Actions */}
        <div className="pt-4 border-t border-slate-200 flex justify-end items-center gap-3">
             {success && <span className="text-emerald-600 text-sm font-bold flex items-center gap-1"><CheckCircle2 className="w-4 h-4" /> Saved</span>}
             <button 
                onClick={handleSave} 
                disabled={loading}
                className="ojs-btn ojs-btn-primary"
             >
                {loading ? 'Saving...' : 'Save'}
             </button>
        </div>
      </div>
    </div>
  );
}
