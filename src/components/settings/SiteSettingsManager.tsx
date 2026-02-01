"use client";

import { useState, useEffect, useRef } from "react";
import { updateSiteSettings, getSiteSettings } from "@/app/actions/site-settings-actions";
import { getStaticPages } from "@/app/actions/static-page-actions";
import { uploadBrandingFile } from "@/app/actions/upload-actions";
import { StaticPage } from "@prisma/client";
import { Save, Loader2, Layout, Palette, Menu, FileText, Image as ImageIcon, Twitter, Facebook, Linkedin, Instagram } from "lucide-react";
import NavigationMenuManager from "@/components/settings/NavigationMenuManager";
import StaticPagesManager from "@/components/settings/StaticPagesManager";

// Type for our site settings
interface SiteSettings {
  siteTitle: string;
  siteDescription: string;
  contactEmail: string;
  homepageContent: string;
  
  logoUrl: string;
  faviconUrl: string;
  footerContent: string;
  copyrightText: string;

  primaryColor: string;
  secondaryColor: string;
  headingFont: string;
  bodyFont: string;

  heroTitle: string;
  heroDescription: string;
  showHeroSection: boolean;

  contactAddress: string;
  twitterUrl: string;
  facebookUrl: string;
  linkedinUrl: string;
  instagramUrl: string;
}

export default function SiteSettingsManager({ initialTab = "setup" }: { initialTab?: "setup" | "theme" | "navigation" | "pages" }) {
  const [activeTab, setActiveTab] = useState<"setup" | "theme" | "navigation" | "pages">(initialTab);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState<SiteSettings>({} as SiteSettings);
  const [staticPages, setStaticPages] = useState<StaticPage[]>([]);

  // File Upload State
  const [uploading, setUploading] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [activeUploadType, setActiveUploadType] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
       const [s, pages] = await Promise.all([
         getSiteSettings(),
         getStaticPages(undefined)
       ]);
       setSettings(s as unknown as SiteSettings);
       setStaticPages(pages as StaticPage[]);
       setLoading(false);
    }
    load();
  }, []);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activeUploadType) return;

    setUploading(activeUploadType);
    const formData = new FormData();
    formData.append("file", file);
    // No journalId for site-wide settings means it goes to site-global
    formData.append("type", activeUploadType);

    try {
      const res = await uploadBrandingFile(formData);
      if (res.success) {
        setSettings(prev => ({ ...prev, [activeUploadType === "logo" ? "logoUrl" : "faviconUrl"]: res.path }));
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

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      setSaving(true);
      const formData = new FormData(e.currentTarget);
      
      // Manually append checkboxes
      if (!e.currentTarget.showHeroSection?.checked) {
          formData.append("showHeroSection", "false"); 
      } else {
           formData.append("showHeroSection", "true"); 
      }
      
      await updateSiteSettings(formData);
      setSaving(false);
      
      // Update local state
      const updated = await getSiteSettings();
      setSettings(updated as unknown as SiteSettings);
      
      alert("Settings saved successfully!");
  };

  if (loading) return <div className="p-12 text-center text-slate-500"><Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-[#007ab2]" /> Loading settings...</div>;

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
                    
                    <form onSubmit={handleSave} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                             <label className="block">
                                <span className="text-xs font-black text-slate-500 uppercase tracking-widest block mb-1.5">Site Title</span>
                                <input name="siteTitle" type="text" defaultValue={settings.siteTitle} className="ojs-input" />
                            </label>
                             <label className="block">
                                <span className="text-xs font-black text-slate-500 uppercase tracking-widest block mb-1.5">Contact Email</span>
                                <input name="contactEmail" type="email" defaultValue={settings.contactEmail} className="ojs-input" />
                            </label>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-100">
                             <div className="space-y-2">
                                <span className="text-xs font-black text-slate-500 uppercase tracking-widest block">Logo & Favicon</span>
                                <div className="space-y-3">
                                   
                                   <div className="space-y-1">
                                      <label className="text-[10px] font-bold text-slate-400 uppercase">Logo URL</label>
                                      <div className="flex gap-2">
                                          <input 
                                            name="logoUrl" 
                                            type="text" 
                                            placeholder="https://..." 
                                            value={settings.logoUrl || ""} 
                                            onChange={e => setSettings({...settings, logoUrl: e.target.value})}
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
                                   </div>

                                   <div className="space-y-1">
                                      <label className="text-[10px] font-bold text-slate-400 uppercase">Favicon URL</label>
                                      <div className="flex gap-2">
                                          <input 
                                            name="faviconUrl" 
                                            type="text" 
                                            placeholder="https://..." 
                                            value={settings.faviconUrl || ""} 
                                            onChange={e => setSettings({...settings, faviconUrl: e.target.value})} 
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
                                   </div>

                                </div>
                             </div>
                             <div className="space-y-2">
                                <span className="text-xs font-black text-slate-500 uppercase tracking-widest block">Footer & Copyright</span>
                                <div className="space-y-3">
                                   <textarea name="footerContent" rows={2} placeholder="Footer blurb..." defaultValue={settings.footerContent} className="ojs-input" />
                                   <input name="copyrightText" type="text" placeholder="© 2024..." defaultValue={settings.copyrightText} className="ojs-input" />
                                </div>
                             </div>
                        </div>

                        <div className="pt-4 border-t border-slate-100">
                            <h4 className="text-sm font-bold text-slate-700 mb-4 flex items-center gap-2"><ImageIcon className="w-4 h-4 text-[#007ab2]" /> Homepage Hero Section</h4>
                            <div className="bg-slate-50 p-4 border border-slate-100 rounded-sm space-y-4">
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input type="checkbox" name="showHeroSection" defaultChecked={settings.showHeroSection} className="w-4 h-4 text-[#007ab2]" />
                                    <span className="text-xs font-bold text-slate-700 uppercase tracking-tight">Show Hero Banner</span>
                                </label>
                                <div className="grid grid-cols-1 gap-4">
                                    <input name="heroTitle" type="text" placeholder="Hero Headline" defaultValue={settings.heroTitle} className="ojs-input font-bold" />
                                    <textarea name="heroDescription" rows={3} placeholder="Hero Subtext..." defaultValue={settings.heroDescription} className="ojs-input" />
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

                    <form onSubmit={handleSave} className="space-y-8">
                        {/* Colors */}
                        <div className="space-y-4">
                           <h4 className="text-xs font-black text-slate-500 uppercase tracking-widest border-b border-slate-100 pb-2">Brand Colors</h4>
                           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                               <label className="block group">
                                  <span className="text-xs font-bold text-slate-600 block mb-1 group-hover:text-[#007ab2]">Primary Color</span>
                                  <div className="flex items-center gap-3">
                                     <input type="color" name="primaryColor" defaultValue={settings.primaryColor} className="w-10 h-10 p-0 border-0 rounded cursor-pointer" />
                                     <input type="text" name="primaryColor" defaultValue={settings.primaryColor} className="ojs-input font-mono w-28 uppercase" />
                                  </div>
                               </label>
                               <label className="block group">
                                  <span className="text-xs font-bold text-slate-600 block mb-1 group-hover:text-[#007ab2]">Secondary Color</span>
                                  <div className="flex items-center gap-3">
                                     <input type="color" name="secondaryColor" defaultValue={settings.secondaryColor} className="w-10 h-10 p-0 border-0 rounded cursor-pointer" />
                                     <input type="text" name="secondaryColor" defaultValue={settings.secondaryColor} className="ojs-input font-mono w-28 uppercase" />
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
                                  <select name="headingFont" defaultValue={settings.headingFont} className="ojs-input font-sans">
                                      <option value="Inter">Inter (Clean)</option>
                                      <option value="Roboto">Roboto (Standard)</option>
                                      <option value="Merriweather">Merriweather (Classic)</option>
                                      <option value="Montserrat">Montserrat (Modern)</option>
                                      <option value="Playfair Display">Playfair Display (Elegant)</option>
                                  </select>
                               </label>
                               <label className="block">
                                  <span className="text-xs font-bold text-slate-600 block mb-1">Body Font</span>
                                  <select name="bodyFont" defaultValue={settings.bodyFont} className="ojs-input font-sans">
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
                                  <input name="twitterUrl" type="text" placeholder="Twitter Profile URL" defaultValue={settings.twitterUrl} className="ojs-input pl-9" />
                               </div>
                               <div className="relative">
                                  <Facebook className="w-4 h-4 text-blue-600 absolute left-3 top-2.5" />
                                  <input name="facebookUrl" type="text" placeholder="Facebook Page URL" defaultValue={settings.facebookUrl} className="ojs-input pl-9" />
                               </div>
                               <div className="relative">
                                  <Linkedin className="w-4 h-4 text-blue-700 absolute left-3 top-2.5" />
                                  <input name="linkedinUrl" type="text" placeholder="LinkedIn Company URL" defaultValue={settings.linkedinUrl} className="ojs-input pl-9" />
                               </div>
                               <div className="relative">
                                  <Instagram className="w-4 h-4 text-pink-600 absolute left-3 top-2.5" />
                                  <input name="instagramUrl" type="text" placeholder="Instagram Profile URL" defaultValue={settings.instagramUrl} className="ojs-input pl-9" />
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
                     <NavigationMenuManager journalId={undefined} staticPages={staticPages} includeSystemItems={false} />
                 </div>
            )}

            {activeTab === "pages" && (
                 <div className="bg-white border border-slate-200 shadow-sm rounded-sm p-6 animate-in fade-in zoom-in-95 duration-200">
                     <StaticPagesManager journalId={undefined} />
                 </div>
            )}

        </div>
    </div>
  );
}
