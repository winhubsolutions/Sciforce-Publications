"use client";

import { useState, useEffect } from "react";
import { Save, FileText, Trash2, ArrowUp, ArrowDown, ExternalLink, ChevronRight, ChevronDown, HelpCircle, GripVertical, X, Plus } from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";
import { addSubmissionToIssue, removeSubmissionFromIssue, getAvailableSubmissions, createIssueGalley, deleteIssueGalley, updateIssueData } from "@/app/actions/issue-actions";
import { uploadIssueGalley } from "@/app/actions/upload-actions";

interface IssueGalley {
  id: string;
  label: string;
  locale: string | null;
  publisherId: string | null;
  fileUrl: string;
  createdAt: Date;
}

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
  description: string | null;
  urlPath: string | null;
  isPublished: boolean;
  datePublished: Date | null;
  articles: ArticleSummary[];
  galleys?: IssueGalley[];
}

interface IssueDetailManagerProps {
  issue: IssueDetail;
  subdomain: string;
  journalId: string;
}

export default function IssueDetailManager({ issue, subdomain, journalId }: IssueDetailManagerProps) {
  const [activeTab, setActiveTab] = useState<"toc" | "data" | "galleys">("toc");
  const [expandedArticles, setExpandedArticles] = useState<Set<string>>(new Set());
  const [isSubmissionModalOpen, setIsSubmissionModalOpen] = useState(false);
  const [isGalleyModalOpen, setIsGalleyModalOpen] = useState(false);
  const [availableSubmissions, setAvailableSubmissions] = useState<any[]>([]);
  const [selectedSubmissions, setSelectedSubmissions] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);
  
  const [galleyFormData, setGalleyFormData] = useState({
    label: "",
    locale: "English",
    publisherId: "",
    fileUrl: ""
  });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  
  const [formData, setFormData] = useState({
    title: issue.title || "",
    number: issue.number,
    year: issue.year.toString(),
    volume: issue.volume?.number.toString() || "",
    description: issue.description || "",
    urlPath: issue.urlPath || ""
  });

  const handleSave = async () => {
    setLoading(true);
    try {
      await updateIssueData(issue.id, formData);
      alert('Issue data updated successfully');
    } catch (err) {
      alert('Error updating issue data');
    } finally {
      setLoading(false);
    }
  };

  // Group articles by section
  const articlesBySection = issue.articles.reduce((acc, article) => {
    const sectionTitle = article.section?.title || "Articles";
    if (!acc[sectionTitle]) acc[sectionTitle] = [];
    acc[sectionTitle].push(article);
    return acc;
  }, {} as Record<string, ArticleSummary[]>);

  const sections = Object.keys(articlesBySection).sort();

  const toggleArticle = (id: string) => {
    const newExpanded = new Set(expandedArticles);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedArticles(newExpanded);
  };

  const handleOpenSubmissionModal = async () => {
    setLoading(true);
    try {
      const subs = await getAvailableSubmissions(journalId);
      setAvailableSubmissions(subs);
      setIsSubmissionModalOpen(true);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddSubmissions = async () => {
    setLoading(true);
    try {
      for (const subId of Array.from(selectedSubmissions)) {
        await addSubmissionToIssue(issue.id, subId);
      }
      setIsSubmissionModalOpen(false);
      setSelectedSubmissions(new Set());
      window.location.reload(); // Refresh to show new articles
    } catch (err) {
      alert('Error adding submissions');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveArticle = async (articleId: string) => {
    if (!confirm('Remove this article from the issue?')) return;
    setLoading(true);
    try {
      await removeSubmissionFromIssue(articleId, issue.id);
      window.location.reload();
    } catch (err) {
      alert('Error removing article');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateGalley = async () => {
    if (!galleyFormData.label) {
      alert('Please enter a galley label');
      return;
    }
    
    if (!selectedFile && !galleyFormData.fileUrl) {
      alert('Please upload a file or provide a file URL');
      return;
    }
    
    setLoading(true);
    try {
      let fileUrl = galleyFormData.fileUrl;
      
      // Upload file if selected
      if (selectedFile) {
        setUploading(true);
        const formData = new FormData();
        formData.append('file', selectedFile);
        fileUrl = await uploadIssueGalley(formData);
        setUploading(false);
      }
      
      await createIssueGalley(issue.id, {
        ...galleyFormData,
        fileUrl
      });
      
      setIsGalleyModalOpen(false);
      setGalleyFormData({ label: "", locale: "English", publisherId: "", fileUrl: "" });
      setSelectedFile(null);
      window.location.reload();
    } catch (err) {
      alert('Error creating galley');
    } finally {
      setLoading(false);
      setUploading(false);
    }
  };

  const handleDeleteGalley = async (galleyId: string) => {
    if (!confirm('Delete this galley?')) return;
    setLoading(true);
    try {
      await deleteIssueGalley(galleyId, issue.id);
      window.location.reload();
    } catch (err) {
      alert('Error deleting galley');
    } finally {
      setLoading(false);
    }
  };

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
                        <div key={att.id} className="space-y-1">
                          <div className="flex items-start gap-2 group">
                            <button 
                              onClick={() => toggleArticle(att.id)}
                              className="mt-0.5 text-slate-400 hover:text-slate-600"
                            >
                              {expandedArticles.has(att.id) ? (
                                <ChevronDown className="w-4 h-4" />
                              ) : (
                                <ChevronRight className="w-4 h-4" />
                              )}
                            </button>
                            <div className="text-sm text-[#007ab2] cursor-pointer hover:underline font-medium">
                              {att.title}
                            </div>
                          </div>
                          {expandedArticles.has(att.id) && (
                            <div className="pl-6 flex gap-2">
                              <button 
                                onClick={handleOpenSubmissionModal}
                                className="text-xs text-[#007ab2] font-bold hover:underline"
                              >
                                Submission
                              </button>
                              <button 
                                onClick={() => handleRemoveArticle(att.id)}
                                className="text-xs text-[#007ab2] font-bold hover:underline"
                              >
                                Remove
                              </button>
                            </div>
                          )}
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
                                <button 
                  onClick={handleSave}
                  disabled={loading}
                  className="ojs-btn ojs-btn-primary px-6"
                >
                  {loading ? 'Saving...' : 'Save'}
                </button>

             </div>
          </div>
        )}

        {/* Issue Galleys Tab */}
        {activeTab === "galleys" && (
          <div className="p-6 space-y-4">
            <div className="flex justify-end">
              <button 
                onClick={() => setIsGalleyModalOpen(true)}
                className="ojs-btn ojs-btn-primary px-4"
              >
                Create Issue Galley
              </button>
            </div>

            {(!issue.galleys || issue.galleys.length === 0) ? (
              <div className="text-center py-12">
                <p className="text-slate-400 italic text-sm">Issue galleys allow you to publish a full issue PDF or similar file.</p>
                <p className="text-slate-500 text-sm mt-2">No galleys created yet.</p>
              </div>
            ) : (
              <div className="border border-slate-200 rounded-sm overflow-hidden">
                <table className="w-full">
                  <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                      <th className="text-left px-4 py-3 text-xs font-bold text-slate-700">Galley Label</th>
                      <th className="text-left px-4 py-3 text-xs font-bold text-slate-700">Language</th>
                      <th className="text-left px-4 py-3 text-xs font-bold text-slate-700">Publisher ID</th>
                      <th className="text-right px-4 py-3 text-xs font-bold text-slate-700">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {issue.galleys.map(galley => (
                      <tr key={galley.id} className="border-b border-slate-100 hover:bg-slate-50">
                        <td className="px-4 py-3">
                          <button className="text-sm text-[#007ab2] hover:underline font-medium">
                            {galley.label}
                          </button>
                        </td>
                        <td className="px-4 py-3 text-sm text-slate-600">{galley.locale || '-'}</td>
                        <td className="px-4 py-3 text-sm text-slate-600">{galley.publisherId || '-'}</td>
                        <td className="px-4 py-3 text-right">
                          <button 
                            onClick={() => handleDeleteGalley(galley.id)}
                            className="text-xs text-red-600 hover:underline font-bold"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Create Galley Modal */}
      {isGalleyModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg flex flex-col shadow-2xl rounded-sm">
            <div className="flex justify-between items-center px-6 py-4 border-b border-slate-200">
              <h2 className="text-lg font-bold text-slate-800">Create Issue Galley</h2>
              <button onClick={() => setIsGalleyModalOpen(false)} className="text-slate-400 hover:text-red-500">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-6 space-y-4">
              <div className="space-y-1">
                <label className="text-sm font-bold text-slate-600">Galley Label *</label>
                <input 
                  type="text"
                  className="ojs-input w-full"
                  placeholder="e.g., Full Issue (PDF)"
                  value={galleyFormData.label}
                  onChange={(e) => setGalleyFormData({...galleyFormData, label: e.target.value})}
                />
              </div>

              <div className="space-y-1">
                <label className="text-sm font-bold text-slate-600">Language</label>
                <input 
                  type="text"
                  className="ojs-input w-full"
                  placeholder="e.g., English"
                  value={galleyFormData.locale}
                  onChange={(e) => setGalleyFormData({...galleyFormData, locale: e.target.value})}
                />
              </div>

              <div className="space-y-1">
                <label className="text-sm font-bold text-slate-600">Publisher ID</label>
                <input 
                  type="text"
                  className="ojs-input w-full"
                  placeholder="Optional"
                  value={galleyFormData.publisherId}
                  onChange={(e) => setGalleyFormData({...galleyFormData, publisherId: e.target.value})}
                />
              </div>

              <div className="space-y-1">
                <label className="text-sm font-bold text-slate-600">Upload File *</label>
                <input 
                  type="file"
                  accept=".pdf,.xml,.epub"
                  className="ojs-input w-full"
                  onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                />
                {selectedFile && (
                  <p className="text-xs text-green-600">Selected: {selectedFile.name}</p>
                )}
                <p className="text-xs text-slate-500">Upload a PDF, XML, or EPUB file for the full issue</p>
              </div>
            </div>
            
            <div className="p-4 border-t border-slate-200 flex justify-end gap-2 bg-slate-50">
              <button 
                onClick={() => setIsGalleyModalOpen(false)} 
                className="ojs-btn ojs-btn-secondary"
              >
                Cancel
              </button>
              <button 
                onClick={handleCreateGalley}
                disabled={loading || uploading}
                className="ojs-btn ojs-btn-primary px-6"
              >
                {uploading ? 'Uploading...' : loading ? 'Creating...' : 'Create Galley'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Submission Modal */}
      {isSubmissionModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-2xl max-h-[80vh] flex flex-col shadow-2xl rounded-sm">
            <div className="flex justify-between items-center px-6 py-4 border-b border-slate-200">
              <h2 className="text-lg font-bold text-slate-800">Add Submissions to Issue</h2>
              <button onClick={() => setIsSubmissionModalOpen(false)} className="text-slate-400 hover:text-red-500">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6">
              {availableSubmissions.length === 0 ? (
                <p className="text-slate-500 italic text-sm text-center py-8">No accepted submissions available</p>
              ) : (
                <div className="space-y-2">
                  {availableSubmissions.map(sub => (
                    <label key={sub.id} className="flex items-start gap-3 p-3 hover:bg-slate-50 rounded cursor-pointer border border-transparent hover:border-slate-200">
                      <input 
                        type="checkbox"
                        className="mt-1 rounded border-slate-300 text-[#007ab2] focus:ring-[#007ab2]"
                        checked={selectedSubmissions.has(sub.id)}
                        onChange={(e) => {
                          const newSelected = new Set(selectedSubmissions);
                          if (e.target.checked) {
                            newSelected.add(sub.id);
                          } else {
                            newSelected.delete(sub.id);
                          }
                          setSelectedSubmissions(newSelected);
                        }}
                      />
                      <div className="flex-1">
                        <div className="text-sm font-medium text-slate-800">{sub.title}</div>
                        <div className="text-xs text-slate-500 mt-1">
                          {sub.author.fullName} • {sub.section?.title || 'No Section'}
                        </div>
                      </div>
                    </label>
                  ))}
                </div>
              )}
            </div>
            
            <div className="p-4 border-t border-slate-200 flex justify-end gap-2 bg-slate-50">
              <button 
                onClick={() => setIsSubmissionModalOpen(false)} 
                className="ojs-btn ojs-btn-secondary"
              >
                Cancel
              </button>
              <button 
                onClick={handleAddSubmissions}
                disabled={selectedSubmissions.size === 0 || loading}
                className="ojs-btn ojs-btn-primary px-6"
              >
                {loading ? 'Adding...' : `Add Selected (${selectedSubmissions.size})`}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
