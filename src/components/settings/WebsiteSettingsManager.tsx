"use client";

import { useState, useRef } from "react";
import { Save, Loader2, Layout, Palette, Menu, FileText, Twitter, Facebook, Linkedin, Instagram, Globe } from "lucide-react";
import { updateWebsiteSettings } from "@/app/actions/website-actions";
import { uploadBrandingFile } from "@/app/actions/upload-actions";
import StaticPagesManager from "./StaticPagesManager";
import NavigationMenuManager from "./NavigationMenuManager";
import RichTextEditor from "@/components/ui/RichTextEditor";
import { JournalWithMenus } from "@/lib/journal";
import Image from "next/image";

export default function WebsiteSettingsManager({ journal }: { journal: JournalWithMenus }) {
  const [activeTab, setActiveTab] = useState<"setup" | "theme" | "navigation" | "pages">("setup");
  const [saving, setSaving] = useState(false);
  
  // Branding & Style state
  const [logoUrl, setLogoUrl] = useState(journal.logoUrl || "");
  const [faviconUrl, setFaviconUrl] = useState(journal.faviconUrl || "");
  const [thumbnailUrl, setThumbnailUrl] = useState(journal.thumbnailUrl || "");
  const [heroBackgroundUrl, setHeroBackgroundUrl] = useState(journal.heroBackgroundUrl || "");
  const [footerContent, setFooterContent] = useState(journal.footerContent || "");
  
  // Theme state
  const [primaryColor, setPrimaryColor] = useState(journal.primaryColor || "#007ab2");
  const [accentColor, setAccentColor] = useState(journal.accentColor || "#005a8e");
  const [headingFont, setHeadingFont] = useState(journal.headingFont || "Inter");
  const [bodyFont, setBodyFont] = useState(journal.bodyFont || "Inter");
  
  // Information blurbs state
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [readersInfo, setReadersInfo] = useState((journal as any).readersInfo || "");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [authorsInfo, setAuthorsInfo] = useState((journal as any).authorsInfo || "");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [librariansInfo, setLibrariansInfo] = useState((journal as any).librariansInfo || "");

  // Social state
  const [twitterUrl, setTwitterUrl] = useState(journal.twitterUrl || "");
  const [facebookUrl, setFacebookUrl] = useState(journal.facebookUrl || "");
  const [linkedinUrl, setLinkedinUrl] = useState(journal.linkedinUrl || "");
  const [instagramUrl, setInstagramUrl] = useState(journal.instagramUrl || "");

  // File Upload State
  const [uploading, setUploading] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [activeUploadType, setActiveUploadType] = useState<string | null>(null);

  const handleSaveAppearance = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setSaving(true);
    try {
      await updateWebsiteSettings(journal.id, {
        logoUrl,
        faviconUrl,
        thumbnailUrl,
        heroBackgroundUrl,
        footerContent,
        primaryColor,
        accentColor,
        headingFont,
        bodyFont,
        twitterUrl,
        facebookUrl,
        linkedinUrl,
        instagramUrl,
        readersInfo,
        authorsInfo,
        librariansInfo,
      });
      alert("Settings saved successfully.");
    } catch (error) {
      console.error(error);
      alert("Failed to save settings.");
    } finally {
      setSaving(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activeUploadType) return;

    setUploading(activeUploadType);
    const formData = new FormData();
    formData.append("file", file);
    formData.append("journalId", journal.id);
    formData.append("type", activeUploadType);

    try {
      const res = await uploadBrandingFile(formData);
      if (res.success) {
        if (activeUploadType === "logo") setLogoUrl(res.path);
        else if (activeUploadType === "favicon") setFaviconUrl(res.path);
        else if (activeUploadType === "thumbnail") setThumbnailUrl(res.path);
        else if (activeUploadType === "hero") setHeroBackgroundUrl(res.path);
      }
    } catch (error) {
      console.error(error);
      alert("Upload failed.");
    } finally {
      setUploading(null);
      setActiveUploadType(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const triggerUpload = (type: string) => {
    setActiveUploadType(type);
    fileInputRef.current?.click();
  };

  return (
    <div className="flex flex-col md:flex-row gap-6 items-start">
         {/* Hidden File Input */}
         <input 
            type="file" 
            ref={fileInputRef} 
            className="hidden" 
            accept="image/*" 
            onChange={handleFileUpload} 
        />

        {/* Sidebar Navigation */}
        <div className="w-full md:w-64 bg-white border border-slate-200 shadow-sm rounded-sm shrink-0">
            <div className="p-4 border-b border-slate-100 bg-slate-50">
               <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest">Settings Menu</h3>
            </div>
            <div className="p-2 space-y-1">
                <button 
                  onClick={() => setActiveTab("setup")}
                  className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-bold rounded-sm transition-colors text-left ${activeTab === 'setup' ? 'bg-[#007ab2] text-white' : 'text-slate-600 hover:bg-slate-50'}`}
                >
                    <Layout className="w-4 h-4" /> Global Identity
                </button>
                <button 
                  onClick={() => setActiveTab("theme")}
                  className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-bold rounded-sm transition-colors text-left ${activeTab === 'theme' ? 'bg-[#007ab2] text-white' : 'text-slate-600 hover:bg-slate-50'}`}
                >
                    <Palette className="w-4 h-4" /> Theme & Colors
                </button>
                <button 
                  onClick={() => setActiveTab("navigation")}
                  className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-bold rounded-sm transition-colors text-left ${activeTab === 'navigation' ? 'bg-[#007ab2] text-white' : 'text-slate-600 hover:bg-slate-50'}`}
                >
                    <Menu className="w-4 h-4" /> Navigation Menus
                </button>
                <button 
                  onClick={() => setActiveTab("pages")}
                  className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-bold rounded-sm transition-colors text-left ${activeTab === 'pages' ? 'bg-[#007ab2] text-white' : 'text-slate-600 hover:bg-slate-50'}`}
                >
                    <FileText className="w-4 h-4" /> Custom Pages
                </button>
            </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 w-full space-y-6">
            
            {activeTab === "setup" && (
                <div className="bg-white border border-slate-200 shadow-sm rounded-sm p-6 animate-in fade-in zoom-in-95 duration-200">
                    <div className="mb-6 border-b border-slate-100 pb-4">
                        <h2 className="text-xl font-bold text-slate-800 tracking-tight">Global Identity</h2>
                        <p className="text-xs text-slate-500 mt-1">Manage core website details, branding, and contact information.</p>
                    </div>
                    
                    <form onSubmit={handleSaveAppearance} className="space-y-6">
                        <div className="space-y-2">
                            <span className="text-xs font-black text-slate-500 uppercase tracking-widest block mb-1.5">Journal Name</span>
                            <input type="text" value={journal.name} disabled className="ojs-input bg-slate-50 text-slate-500 cursor-not-allowed" />
                            <p className="text-[10px] text-slate-400">To change the journal name, please visit Journal Settings.</p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-100">
                             <div className="space-y-2">
                                <span className="text-xs font-black text-slate-500 uppercase tracking-widest block">Logo & Favicon</span>
                                <div className="space-y-4">
                                   
                                   <div className="space-y-1">
                                      <label className="text-[10px] font-bold text-slate-400 uppercase">Logo URL</label>
                                      <div className="flex gap-2">
                                          <input 
                                            type="text" 
                                            placeholder="https://..." 
                                            value={logoUrl} 
                                            onChange={e => setLogoUrl(e.target.value)}
                                            className="ojs-input font-mono text-xs flex-1" 
                                          />
                                          <button 
                                            type="button" 
                                            onClick={() => triggerUpload("logo")}
                                            disabled={!!uploading}
                                            className="px-3 py-2 bg-slate-100 border border-slate-200 text-slate-600 text-xs font-bold hover:bg-slate-200 rounded-sm"
                                          >
                                            {uploading === "logo" ? <Loader2 className="w-4 h-4 animate-spin" /> : "Upload"}
                                          </button>
                                      </div>
                                      {logoUrl && <div className="mt-2 relative w-full h-12 bg-slate-50 border border-slate-100 rounded-sm"><Image src={logoUrl} alt="Logo" fill className="object-contain p-2" /></div>}
                                   </div>

                                   <div className="space-y-1">
                                      <label className="text-[10px] font-bold text-slate-400 uppercase">Favicon URL</label>
                                      <div className="flex gap-2">
                                          <input 
                                            type="text" 
                                            placeholder="https://..." 
                                            value={faviconUrl} 
                                            onChange={e => setFaviconUrl(e.target.value)} 
                                            className="ojs-input font-mono text-xs flex-1" 
                                          />
                                          <button 
                                            type="button" 
                                            onClick={() => triggerUpload("favicon")}
                                            disabled={!!uploading}
                                            className="px-3 py-2 bg-slate-100 border border-slate-200 text-slate-600 text-xs font-bold hover:bg-slate-200 rounded-sm"
                                          >
                                            {uploading === "favicon" ? <Loader2 className="w-4 h-4 animate-spin" /> : "Upload"}
                                          </button>
                                      </div>
                                      {faviconUrl && <div className="mt-2 relative w-8 h-8 bg-slate-50 border border-slate-100 rounded-sm"><Image src={faviconUrl} alt="Favicon" fill className="object-contain p-1" /></div>}
                                   </div>

                                </div>
                             </div>
                             <div className="space-y-2">
                                <span className="text-xs font-black text-slate-500 uppercase tracking-widest block">Images & Footer</span>
                                <div className="space-y-4">
                                   <div className="space-y-1">
                                      <label className="text-[10px] font-bold text-slate-400 uppercase">Homepage Hero Image</label>
                                      <div className="flex gap-2">
                                          <input 
                                            type="text" 
                                            value={heroBackgroundUrl} 
                                            onChange={e => setHeroBackgroundUrl(e.target.value)} 
                                            className="ojs-input font-mono text-xs flex-1" 
                                          />
                                          <button type="button" onClick={() => triggerUpload("hero")} disabled={!!uploading} className="px-3 py-2 bg-slate-100 border border-slate-200 text-slate-600 text-xs font-bold hover:bg-slate-200 rounded-sm">
                                            {uploading === "hero" ? <Loader2 className="w-4 h-4 animate-spin" /> : "Upload"}
                                          </button>
                                      </div>
                                   </div>
                                    <div className="space-y-1">
                                      <label className="text-[10px] font-bold text-slate-400 uppercase">Journal Thumbnail</label>
                                      <div className="flex gap-2">
                                          <input 
                                            type="text" 
                                            value={thumbnailUrl} 
                                            onChange={e => setThumbnailUrl(e.target.value)} 
                                            className="ojs-input font-mono text-xs flex-1" 
                                          />
                                          <button type="button" onClick={() => triggerUpload("thumbnail")} disabled={!!uploading} className="px-3 py-2 bg-slate-100 border border-slate-200 text-slate-600 text-xs font-bold hover:bg-slate-200 rounded-sm">
                                            {uploading === "thumbnail" ? <Loader2 className="w-4 h-4 animate-spin" /> : "Upload"}
                                          </button>
                                      </div>
                                   </div>
                                   <div className="space-y-1">
                                       <label className="text-[10px] font-bold text-slate-400 uppercase">Page Footer</label>
                                       <textarea rows={2} placeholder="Footer blurb..." value={footerContent} onChange={e => setFooterContent(e.target.value)} className="ojs-input" />
                                   </div>
                                </div>
                             </div>
                        </div>

                        <div className="pt-4 border-t border-slate-100 space-y-6">
                            <h4 className="text-sm font-bold text-slate-700 flex items-center gap-2"><Globe className="w-4 h-4 text-[#007ab2]" /> Information Blocks</h4>
                            
                            <div className="space-y-4">
                                <div className="space-y-1">
                                    <label className="text-[10px] font-bold text-slate-400 uppercase">For Readers</label>
                                    <RichTextEditor value={readersInfo} onChange={setReadersInfo} placeholder="Information for readers..." />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-[10px] font-bold text-slate-400 uppercase">For Authors</label>
                                    <RichTextEditor value={authorsInfo} onChange={setAuthorsInfo} placeholder="Information for authors..." />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-[10px] font-bold text-slate-400 uppercase">For Librarians</label>
                                    <RichTextEditor value={librariansInfo} onChange={setLibrariansInfo} placeholder="Information for librarians..." />
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-end pt-4">
                            <button type="submit" disabled={saving} className="ojs-btn ojs-btn-primary px-6 py-2 flex items-center gap-2">
                                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                                Save Changes
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {activeTab === "theme" && (
                <div className="bg-white border border-slate-200 shadow-sm rounded-sm p-6 animate-in fade-in zoom-in-95 duration-200">
                    <div className="mb-6 border-b border-slate-100 pb-4">
                        <h2 className="text-xl font-bold text-slate-800 tracking-tight">Theme & Appearance</h2>
                        <p className="text-xs text-slate-500 mt-1">Customize global colors, fonts, and social connections.</p>
                    </div>

                    <form onSubmit={handleSaveAppearance} className="space-y-8">
                        {/* Colors */}
                        <div className="space-y-4">
                           <h4 className="text-xs font-black text-slate-500 uppercase tracking-widest border-b border-slate-100 pb-2">Brand Colors</h4>
                           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                               <label className="block group">
                                  <span className="text-xs font-bold text-slate-600 block mb-1 group-hover:text-[#007ab2]">Primary Color</span>
                                  <div className="flex items-center gap-3">
                                     <input type="color" value={primaryColor} onChange={e => setPrimaryColor(e.target.value)} className="w-10 h-10 p-0 border-0 rounded cursor-pointer" />
                                     <input type="text" value={primaryColor} onChange={e => setPrimaryColor(e.target.value)} className="ojs-input font-mono w-28 uppercase" />
                                  </div>
                               </label>
                               <label className="block group">
                                  <span className="text-xs font-bold text-slate-600 block mb-1 group-hover:text-[#007ab2]">Secondary Color</span>
                                  <div className="flex items-center gap-3">
                                     <input type="color" value={accentColor} onChange={e => setAccentColor(e.target.value)} className="w-10 h-10 p-0 border-0 rounded cursor-pointer" />
                                     <input type="text" value={accentColor} onChange={e => setAccentColor(e.target.value)} className="ojs-input font-mono w-28 uppercase" />
                                  </div>
                               </label>
                           </div>
                        </div>

                        {/* Fonts */}
                        <div className="space-y-4">
                           <h4 className="text-xs font-black text-slate-500 uppercase tracking-widest border-b border-slate-100 pb-2">Typography</h4>
                           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                               <label className="block">
                                  <span className="text-xs font-bold text-slate-600 block mb-1">Heading Font</span>
                                  <select value={headingFont} onChange={e => setHeadingFont(e.target.value)} className="ojs-input font-sans">
                                      <option value="Inter">Inter (Clean)</option>
                                      <option value="Roboto">Roboto (Standard)</option>
                                      <option value="Merriweather">Merriweather (Classic)</option>
                                      <option value="Montserrat">Montserrat (Modern)</option>
                                      <option value="Playfair Display">Playfair Display (Elegant)</option>
                                  </select>
                               </label>
                               <label className="block">
                                  <span className="text-xs font-bold text-slate-600 block mb-1">Body Font</span>
                                  <select value={bodyFont} onChange={e => setBodyFont(e.target.value)} className="ojs-input font-sans">
                                      <option value="Inter">Inter</option>
                                      <option value="Roboto">Roboto</option>
                                      <option value="Open Sans">Open Sans</option>
                                      <option value="Lato">Lato</option>
                                      <option value="Lora">Lora (Serif)</option>
                                  </select>
                               </label>
                           </div>
                        </div>

                        {/* Social Links */}
                         <div className="space-y-4">
                           <h4 className="text-xs font-black text-slate-500 uppercase tracking-widest border-b border-slate-100 pb-2">Social Connections</h4>
                           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                               <div className="relative">
                                  <Twitter className="w-4 h-4 text-sky-500 absolute left-3 top-2.5" />
                                  <input type="text" value={twitterUrl} onChange={e => setTwitterUrl(e.target.value)} placeholder="Twitter Profile URL" className="ojs-input pl-9" />
                               </div>
                               <div className="relative">
                                  <Facebook className="w-4 h-4 text-blue-600 absolute left-3 top-2.5" />
                                  <input type="text" value={facebookUrl} onChange={e => setFacebookUrl(e.target.value)} placeholder="Facebook Page URL" className="ojs-input pl-9" />
                               </div>
                               <div className="relative">
                                  <Linkedin className="w-4 h-4 text-blue-700 absolute left-3 top-2.5" />
                                  <input type="text" value={linkedinUrl} onChange={e => setLinkedinUrl(e.target.value)} placeholder="LinkedIn Company URL" className="ojs-input pl-9" />
                               </div>
                               <div className="relative">
                                  <Instagram className="w-4 h-4 text-pink-600 absolute left-3 top-2.5" />
                                  <input type="text" value={instagramUrl} onChange={e => setInstagramUrl(e.target.value)} placeholder="Instagram Profile URL" className="ojs-input pl-9" />
                               </div>
                           </div>
                        </div>

                         <div className="flex justify-end pt-4 border-t border-slate-100">
                            <button type="submit" disabled={saving} className="ojs-btn ojs-btn-primary px-6 py-2 flex items-center gap-2">
                                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                                Save Theme Settings
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {activeTab === "navigation" && (
                 <div className="bg-white border border-slate-200 shadow-sm rounded-sm p-6 animate-in fade-in zoom-in-95 duration-200">
                     <NavigationMenuManager journalId={journal.id} staticPages={journal.staticPages} />
                 </div>
            )}

            {activeTab === "pages" && (
                 <div className="bg-white border border-slate-200 shadow-sm rounded-sm p-6 animate-in fade-in zoom-in-95 duration-200">
                     <StaticPagesManager journalId={journal.id} />
                 </div>
            )}

        </div>
    </div>
  );
}
