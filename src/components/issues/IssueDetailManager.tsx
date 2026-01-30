"use client";

import { useState } from "react";
import { Save, FileText, Trash2, ArrowUp, ArrowDown, ExternalLink, ChevronRight, ChevronDown, HelpCircle, GripVertical } from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";

interface ArticleSummary {
  id: string;
  title: string;
  author: { fullName: string };
  section: { title: string } | null;
}

interface IssueDetail {
  id: string;
  volume: { number: number } | null;
  number: string;
  year: number;
  title: string | null;
  isPublished: boolean;
  datePublished: Date | null;
  articles: ArticleSummary[];
}

interface IssueDetailManagerProps {
  issue: IssueDetail;
  subdomain: string;
}

export default function IssueDetailManager({ issue, subdomain }: IssueDetailManagerProps) {
  const [activeTab, setActiveTab] = useState<"toc" | "data" | "galleys">("toc");
  const [formData, setFormData] = useState({
    title: issue.title || "",
    number: issue.number,
    year: issue.year.toString(),
    volume: issue.volume?.number.toString() || "",
    description: "",
    urlPath: "" // Mocked
  });

  // Group articles by section
  const articlesBySection = issue.articles.reduce((acc, article) => {
    const sectionTitle = article.section?.title || "Articles";
    if (!acc[sectionTitle]) acc[sectionTitle] = [];
    acc[sectionTitle].push(article);
    return acc;
  }, {} as Record<string, ArticleSummary[]>);

  const sections = Object.keys(articlesBySection).sort();

  return (
    <div className="bg-white rounded-sm shadow-sm border border-slate-200">
      {/* Header Title Bar */}
      <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center bg-white">
        <h1 className="text-lg font-bold text-slate-800">
          Issue Management: Vol. {issue.volume?.number} No. {issue.number} ({issue.year}): {issue.title || "Untitled"}
        </h1>
        {/* Close/Back button concept would go here if it was a true modal, but this is a page */}
      </div>

      {/* Tabs */}
      <div className="flex items-center justify-between px-6 border-b border-slate-200 bg-white pt-2">
        <div className="flex gap-1">
          <button 
            onClick={() => setActiveTab("toc")}
            className={`px-4 py-3 text-sm font-bold border-t-2 border-r border-l rounded-t-sm transition-all relative top-[1px] ${activeTab === 'toc' ? 'border-slate-200 border-b-white bg-white text-slate-800' : 'border-transparent text-[#007ab2] hover:bg-slate-50'}`}
          >
            Table of Contents
          </button>
          <button 
            onClick={() => setActiveTab("data")}
            className={`px-4 py-3 text-sm font-bold border-t-2 border-r border-l rounded-t-sm transition-all relative top-[1px] ${activeTab === 'data' ? 'border-slate-200 border-b-white bg-white text-slate-800' : 'border-transparent text-[#007ab2] hover:bg-slate-50'}`}
          >
            Issue Data
          </button>
          <button 
            onClick={() => setActiveTab("galleys")}
            className={`px-4 py-3 text-sm font-bold border-t-2 border-r border-l rounded-t-sm transition-all relative top-[1px] ${activeTab === 'galleys' ? 'border-slate-200 border-b-white bg-white text-slate-800' : 'border-transparent text-[#007ab2] hover:bg-slate-50'}`}
          >
            Issue Galleys
          </button>
        </div>
        <button className="flex items-center gap-1 text-[#007ab2] text-sm font-bold hover:underline py-3">
            <HelpCircle className="w-4 h-4" /> Help
        </button>
      </div>

      <div className="min-h-[500px]">
        {/* TOC Tab */}
        {activeTab === "toc" && (
          <div className="p-6 space-y-6">
            <div className="flex justify-end border-b border-slate-100 pb-4">
              <button className="ojs-btn bg-white border border-slate-300 text-[#007ab2] font-bold px-4 py-1.5 hover:bg-slate-50">
                Order
              </button>
            </div>

            <div className="space-y-8">
              {sections.length === 0 ? (
                 <div className="text-slate-500 italic text-sm p-4 text-center">No articles assigned to this issue yet.</div>
              ) : (
                sections.map(section => (
                  <div key={section} className="space-y-3">
                    <h3 className="text-sm font-bold text-slate-800">{section}</h3>
                    <div className="space-y-2 pl-4">
                      {articlesBySection[section].map(att => (
                        <div key={att.id} className="flex items-start gap-2 group">
                           <button className="mt-0.5 text-slate-400 hover:text-slate-600">
                              <ChevronRight className="w-4 h-4" />
                           </button>
                           <div className="text-sm text-[#007ab2] cursor-pointer hover:underline font-medium">
                              {att.title}
                           </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Issue Data Tab */}
        {activeTab === "data" && (
          <div className="p-8 max-w-3xl space-y-6">
             {/* Identification */}
             <div className="space-y-4">
                <h3 className="text-lg font-bold text-slate-900 border-b border-slate-200 pb-2">Identification</h3>
                <div className="grid grid-cols-3 gap-6">
                   <div className="space-y-1">
                      <label className="text-sm font-bold text-slate-600">Volume</label>
                      <input 
                         className="ojs-input w-full"
                         value={formData.volume}
                         onChange={e => setFormData({...formData, volume: e.target.value})}
                      />
                   </div>
                   <div className="space-y-1">
                      <label className="text-sm font-bold text-slate-600">Number</label>
                      <input 
                         className="ojs-input w-full"
                         value={formData.number}
                         onChange={e => setFormData({...formData, number: e.target.value})}
                      />
                   </div>
                   <div className="space-y-1">
                      <label className="text-sm font-bold text-slate-600">Year</label>
                      <input 
                         className="ojs-input w-full"
                         value={formData.year}
                         onChange={e => setFormData({...formData, year: e.target.value})}
                      />
                   </div>
                </div>
                <div className="space-y-1">
                    <label className="text-sm font-bold text-slate-600">Title</label>
                    <input 
                       className="ojs-input w-full"
                       value={formData.title}
                       onChange={e => setFormData({...formData, title: e.target.value})}
                    />
                </div>
                <div className="space-y-1">
                    <label className="text-sm font-bold text-slate-600">Description</label>
                    <textarea 
                       rows={4}
                       className="ojs-input w-full"
                       value={formData.description}
                       onChange={e => setFormData({...formData, description: e.target.value})}
                    />
                </div>
                <div className="space-y-1">
                    <label className="text-sm font-bold text-slate-600">URL Path</label>
                    <input 
                       className="ojs-input w-full"
                       value={formData.urlPath}
                       onChange={e => setFormData({...formData, urlPath: e.target.value})}
                    />
                </div>
             </div>

             <div className="bg-slate-50 p-4 border-l-4 border-l-[#007ab2]">
                 <p className="text-sm text-slate-600">
                    <strong>Status:</strong> {issue.isPublished ? `Published on ${issue.datePublished ? format(new Date(issue.datePublished), 'MMMM d, yyyy') : 'Unknown Date'}` : 'Unpublished'}
                 </p>
             </div>

             <div className="flex justify-end">
                <button className="ojs-btn ojs-btn-primary px-6">Save</button>
             </div>
          </div>
        )}

        {/* Issue Galleys Tab */}
        {activeTab === "galleys" && (
           <div className="p-12 text-center">
              <p className="text-slate-400 italic text-sm">Issue galleys allow you to publish a full issue PDF or similar file.</p>
              <button className="mt-4 text-[#007ab2] font-bold text-sm hover:underline">
                 Create Issue Galley
              </button>
           </div>
        )}
      </div>
    </div>
  );
}
