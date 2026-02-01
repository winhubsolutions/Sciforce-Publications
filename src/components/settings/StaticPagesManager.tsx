"use client";

import { useState, useEffect, useRef } from "react";
import { getStaticPages, saveStaticPage, deleteStaticPage } from "@/app/actions/static-page-actions";
import { uploadBrandingFile } from "@/app/actions/upload-actions";
import { Save, Plus, Trash2, Edit2, Loader2, Link as LinkIcon, Info, FileText, PenTool, Image as ImageIcon } from "lucide-react";
import RichTextEditor from "@/components/ui/RichTextEditor";

interface StaticPage {
    id: string;
    path: string;
    title: string;
    content: string;
    metaDescription?: string | null;
    keywords?: string | null;
    isNoIndex?: boolean;
    showInSitemap?: boolean;
    headerImage?: string | null;
    showHeaderImage?: boolean;
}

export default function StaticPagesManager({ journalId }: { journalId?: string }) {
  const [pages, setPages] = useState<StaticPage[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingPage, setEditingPage] = useState<Partial<StaticPage> | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploadingHeader, setUploadingHeader] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    async function load() {
        const fetched = await getStaticPages(journalId);
        setPages(fetched as StaticPage[]);
        setLoading(false);
    }
    load();
  }, [journalId]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPage?.title || !editingPage?.path) return;

    setSaving(true);
    try {
        await saveStaticPage(journalId, {
            path: editingPage.path,
            title: editingPage.title,
            content: editingPage.content || "",
            metaDescription: editingPage.metaDescription || undefined,
            keywords: editingPage.keywords || undefined,
            isNoIndex: editingPage.isNoIndex,
            showInSitemap: editingPage.showInSitemap,
            headerImage: editingPage.headerImage || undefined,
            showHeaderImage: editingPage.showHeaderImage
        });
        
        // Refresh
        const fetched = await getStaticPages(journalId);
        setPages(fetched as StaticPage[]);
        setEditingPage(null);
    } catch (error) {
        console.error(error);
        alert("Failed to save.");
    } finally {
        setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure? This will break any navigation links pointing to this page.")) return;
    try {
        await deleteStaticPage(id);
        setPages(pages.filter(p => p.id !== id));
    } catch {
        alert("Failed to delete.");
    }
  };

  const handleHeaderImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingPage) return;

    setUploadingHeader(true);
    const formData = new FormData();
    formData.append("file", file);
    if (journalId) formData.append("journalId", journalId);
    formData.append("type", "page-header");

    try {
        const res = await uploadBrandingFile(formData);
        if (res.success) {
            setEditingPage({ ...editingPage, headerImage: res.path });
        }
    } catch (error) {
        console.error(error);
        alert("Upload failed.");
    } finally {
        setUploadingHeader(false);
        if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const triggerHeaderUpload = () => {
    fileInputRef.current?.click();
  };

  if (loading) return <div className="p-8 text-center text-slate-400"><Loader2 className="w-5 h-5 animate-spin mx-auto" /></div>;

  return (
    <div className="space-y-6">
       <input 
           type="file" 
           ref={fileInputRef} 
           className="hidden" 
           accept="image/*" 
           onChange={handleHeaderImageUpload} 
       />

       <div className="flex justify-between items-center bg-slate-50 p-4 border border-slate-200">
          <div>
            <h3 className="text-xs font-black text-slate-700 uppercase tracking-widest">Custom Pages</h3>
            <p className="text-[10px] text-slate-500 font-bold uppercase mt-1">Create and manage content for custom URL slugs</p>
          </div>
          <button 
            onClick={() => setEditingPage({ title: '', path: '', content: '', isNoIndex: false, showInSitemap: true, showHeaderImage: false })}
            className="ojs-btn ojs-btn-primary flex items-center gap-2 text-[10px]"
          >
            <Plus className="w-3.5 h-3.5" /> Add New Page
          </button>
       </div>

       {/* Editor Modal */}
       {editingPage && (
         <div className="fixed inset-0 bg-[#1a2b3c]/80 flex items-center justify-center z-50 p-4">
           <div className="bg-white w-full max-w-2xl shadow-2xl border border-slate-200">
             <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex justify-between items-center">
                <h4 className="text-[11px] font-black text-slate-800 uppercase tracking-widest">
                  {editingPage.id ? "Edit Custom Page" : "Create Custom Page"}
                </h4>
                <button onClick={() => setEditingPage(null)} className="text-slate-400 hover:text-slate-600 font-bold text-xl">×</button>
             </div>
             <form onSubmit={handleSave} className="p-6 space-y-5 overflow-y-auto max-h-[80vh]">
                <div className="grid grid-cols-2 gap-4">
                   <div className="space-y-1.5">
                     <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Page Title</label>
                     <input 
                       type="text" 
                       value={editingPage.title} 
                       onChange={e => setEditingPage({...editingPage, title: e.target.value})}
                       className="ojs-input font-bold"
                       placeholder="e.g. For Authors"
                       required
                     />
                   </div>
                   <div className="space-y-1.5">
                     <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">URL Slug (Path)</label>
                     <div className="ojs-input-wrapper">
                        <LinkIcon className="w-4 h-4" />
                        <input 
                          type="text" 
                          value={editingPage.path} 
                          onChange={e => setEditingPage({...editingPage, path: e.target.value.toLowerCase().replace(/ /g, '-')})}
                          className="ojs-input font-mono text-[10px]"
                          placeholder="for-authors"
                          required
                        />
                     </div>
                   </div>
                </div>

                {/* Header Background Section */}
                <div className="bg-slate-50/50 p-4 rounded-sm border border-slate-100 space-y-4">
                   <div className="flex items-center justify-between">
                      <h5 className="text-[10px] font-black text-slate-700 uppercase tracking-widest flex items-center gap-2">
                         <ImageIcon className="w-3.5 h-3.5 text-[#007ab2]" /> Page Header Branding
                      </h5>
                      <label className="flex items-center gap-2 cursor-pointer group">
                         <input 
                           type="checkbox" 
                           checked={editingPage.showHeaderImage || false} 
                           onChange={e => setEditingPage({...editingPage, showHeaderImage: e.target.checked})}
                           className="w-3.5 h-3.5 border-slate-300 rounded text-[#007ab2]"
                         />
                         <span className="text-[9px] font-black text-slate-500 uppercase group-hover:text-slate-800 transition-colors tracking-tighter">Enable Header Image</span>
                      </label>
                   </div>
                   
                   {editingPage.showHeaderImage && (
                      <div className="space-y-2 animate-in fade-in slide-in-from-top-1 duration-200">
                         <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block">Background Image URL</label>
                         <div className="flex gap-2">
                            <input 
                                type="text" 
                                value={editingPage.headerImage || ""} 
                                onChange={e => setEditingPage({...editingPage, headerImage: e.target.value})}
                                className="ojs-input text-[10px] font-mono flex-1"
                                placeholder="https://.../background.jpg"
                            />
                            <button
                                type="button"
                                onClick={triggerHeaderUpload}
                                disabled={uploadingHeader}
                                className="px-3 py-1 bg-slate-100 border border-slate-200 text-slate-600 text-[10px] font-bold hover:bg-slate-200 rounded-sm"
                            >
                                {uploadingHeader ? <Loader2 className="w-3 h-3 animate-spin" /> : "Upload"}
                            </button>
                         </div>
                         <p className="text-[8px] text-slate-400 font-bold uppercase">Use high-quality, academic images (e.g. library, microscopes, abstract geometric patterns).</p>
                      </div>
                   )}
                </div>

                <div className="space-y-1.5">
                   <div className="flex items-center justify-between">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block">Page Content</label>
                      <span className="text-[9px] font-bold text-[#007ab2] flex items-center gap-1 uppercase tracking-tighter"><PenTool className="w-2.5 h-2.5" /> Rich Text Enabled</span>
                   </div>
                   <RichTextEditor 
                      value={editingPage.content || ""}
                      onChange={(val) => setEditingPage({...editingPage, content: val})}
                      minHeight="200px"
                   />
                </div>

                <div className="border-t border-slate-100 pt-5 space-y-4">
                   <h5 className="text-[10px] font-black text-slate-700 uppercase tracking-widest">SEO & Indexing Settings</h5>
                   
                   <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Meta Description</label>
                      <textarea 
                        value={editingPage.metaDescription || ""} 
                        onChange={e => setEditingPage({...editingPage, metaDescription: e.target.value})}
                        className="ojs-input text-xs italic"
                        placeholder="A brief summary for search engine results..."
                        rows={2}
                      />
                   </div>

                   <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Keywords</label>
                        <input 
                          type="text" 
                          value={editingPage.keywords || ""} 
                          onChange={e => setEditingPage({...editingPage, keywords: e.target.value})}
                          className="ojs-input text-xs"
                          placeholder="authors, publishing, ethics"
                        />
                      </div>
                      <div className="flex items-center gap-6 pt-4">
                         <label className="flex items-center gap-2 cursor-pointer group">
                            <input 
                              type="checkbox" 
                              checked={editingPage.isNoIndex || false} 
                              onChange={e => setEditingPage({...editingPage, isNoIndex: e.target.checked})}
                              className="w-3.5 h-3.5 border-slate-300 rounded text-[#007ab2]"
                            />
                            <span className="text-[10px] font-black text-slate-500 uppercase group-hover:text-slate-800 transition-colors">No-Index</span>
                         </label>
                         <label className="flex items-center gap-2 cursor-pointer group">
                            <input 
                              type="checkbox" 
                              checked={editingPage.showInSitemap !== false} 
                              onChange={e => setEditingPage({...editingPage, showInSitemap: e.target.checked})}
                              className="w-3.5 h-3.5 border-slate-300 rounded text-[#007ab2]"
                            />
                            <span className="text-[10px] font-black text-slate-500 uppercase group-hover:text-slate-800 transition-colors">In Sitemap</span>
                         </label>
                      </div>
                   </div>
                </div>

                <div className="pt-4 flex gap-3">
                  <button 
                    type="button"
                    onClick={() => setEditingPage(null)}
                    className="flex-1 ojs-btn ojs-btn-secondary px-4 py-2"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    disabled={saving}
                    className="flex-2 ojs-btn ojs-btn-primary px-4 py-2 flex items-center justify-center gap-2"
                  >
                    {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                    Save Page Content
                  </button>
                </div>
             </form>
           </div>
         </div>
       )}

       <div className="divide-y divide-slate-100 border border-slate-200">
         {pages.length === 0 ? (
           <div className="p-16 text-center text-[11px] font-bold text-slate-400 uppercase tracking-widest italic opacity-50 bg-slate-50/30">
              No custom pages found.
           </div>
         ) : (
           pages.map(page => (
             <div key={page.id} className="p-4 flex items-center justify-between group hover:bg-slate-50 transition-colors">
                <div className="flex items-center gap-4">
                   <div className="w-8 h-8 bg-slate-100 flex items-center justify-center rounded-sm">
                      <FileText className="w-4 h-4 text-slate-400" />
                   </div>
                   <div>
                      <div className="text-xs font-black text-slate-800 uppercase tracking-tight">{page.title}</div>
                      <div className="text-[10px] font-bold text-[#007ab2] flex items-center gap-1 mt-0.5">
                         <LinkIcon className="w-2.5 h-2.5" /> /{page.path}
                      </div>
                   </div>
                </div>
                <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                   <button 
                     onClick={() => setEditingPage(page)}
                     className="p-1.5 text-slate-400 hover:text-[#007ab2] bg-white border border-slate-200 rounded-sm shadow-sm"
                   >
                     <Edit2 className="w-3.5 h-3.5" />
                   </button>
                   <button 
                     onClick={() => handleDelete(page.id)}
                     className="p-1.5 text-slate-400 hover:text-red-500 bg-white border border-slate-200 rounded-sm shadow-sm"
                   >
                     <Trash2 className="w-3.5 h-3.5" />
                   </button>
                </div>
             </div>
           ))
         )}
       </div>

       <div className="p-4 bg-sky-50 border border-sky-100 rounded-sm flex items-start gap-4">
          <Info className="w-4 h-4 text-[#007ab2] shrink-0 mt-0.5" />
          <div className="text-[10px] text-slate-600 leading-relaxed font-bold uppercase tracking-tight">
            These pages can be linked to from the <span className="text-[#007ab2]">Navigation Menu Manager</span> above. 
            Standard links like /readers or /ethics are used to direct users to specific custom content.
          </div>
       </div>
    </div>
  );
}
