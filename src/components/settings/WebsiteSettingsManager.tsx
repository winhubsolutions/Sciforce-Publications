"use client";

import { useState } from "react";
import { Save, Loader2, Image as ImageIcon, Layout, Type, Palette, Twitter, Facebook, Linkedin, Instagram, PenTool, Globe } from "lucide-react";
import { updateWebsiteSettings } from "@/app/actions/website-actions";
import StaticPagesManager from "./StaticPagesManager";
import NavigationMenuManager from "./NavigationMenuManager";
import RichTextEditor from "@/components/ui/RichTextEditor";

interface Journal {
  id: string;
  logoUrl?: string | null;
  faviconUrl?: string | null;
  footerContent?: string | null;
  primaryColor?: string | null;
  accentColor?: string | null;
  headingFont?: string | null;
  bodyFont?: string | null;
  twitterUrl?: string | null;
  facebookUrl?: string | null;
  linkedinUrl?: string | null;
  instagramUrl?: string | null;
  themeSettings?: Record<string, unknown> | null;
}

export default function WebsiteSettingsManager({ journal }: { journal: Journal }) {
  const [activeTab, setActiveTab] = useState("appearance");
  const [saving, setSaving] = useState(false);
  
  // Branding & Style state
  const [logoUrl, setLogoUrl] = useState(journal.logoUrl || "");
  const [faviconUrl, setFaviconUrl] = useState(journal.faviconUrl || "");
  const [footerContent, setFooterContent] = useState(journal.footerContent || "");
  const [primaryColor, setPrimaryColor] = useState(journal.primaryColor || "#007ab2");
  const [accentColor, setAccentColor] = useState(journal.accentColor || "#005a8e");
  const [headingFont, setHeadingFont] = useState(journal.headingFont || "Inter");
  const [bodyFont, setBodyFont] = useState(journal.bodyFont || "Inter");

  // Social state
  const [twitterUrl, setTwitterUrl] = useState(journal.twitterUrl || "");
  const [facebookUrl, setFacebookUrl] = useState(journal.facebookUrl || "");
  const [linkedinUrl, setLinkedinUrl] = useState(journal.linkedinUrl || "");
  const [instagramUrl, setInstagramUrl] = useState(journal.instagramUrl || "");

  const handleSaveAppearance = async () => {
    setSaving(true);
    try {
      await updateWebsiteSettings(journal.id, {
        logoUrl,
        faviconUrl,
        footerContent,
        primaryColor,
        accentColor,
        headingFont,
        bodyFont,
        twitterUrl,
        facebookUrl,
        linkedinUrl,
        instagramUrl,
      });
      alert("Settings saved successfully.");
    } catch (error) {
      console.error(error);
      alert("Failed to save settings.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="ojs-box bg-white overflow-hidden shadow-sm">
      <div className="ojs-box-header flex gap-8 px-8 bg-slate-50 border-b border-slate-200">
         <button 
           onClick={() => setActiveTab("appearance")}
           className={`py-3.5 text-[10px] font-black uppercase tracking-[0.2em] border-b-2 transition-all flex items-center gap-2 ${activeTab === 'appearance' ? 'border-[#007ab2] text-[#007ab2]' : 'border-transparent text-slate-400 hover:text-slate-600'}`}
         >
            <Layout className="w-3.5 h-3.5" /> Appearance
         </button>
         <button 
           onClick={() => setActiveTab("menus")}
           className={`py-3.5 text-[10px] font-black uppercase tracking-[0.2em] border-b-2 transition-all flex items-center gap-2 ${activeTab === 'menus' ? 'border-[#007ab2] text-[#007ab2]' : 'border-transparent text-slate-400 hover:text-slate-600'}`}
         >
            <Type className="w-3.5 h-3.5" /> Navigation
         </button>
         <button 
           onClick={() => setActiveTab("style")}
           className={`py-3.5 text-[10px] font-black uppercase tracking-[0.2em] border-b-2 transition-all flex items-center gap-2 ${activeTab === 'style' ? 'border-[#007ab2] text-[#007ab2]' : 'border-transparent text-slate-400 hover:text-slate-600'}`}
         >
            <Palette className="w-3.5 h-3.5" /> Style & Social
         </button>
         <button 
           onClick={() => setActiveTab("pages")}
           className={`py-3.5 text-[10px] font-black uppercase tracking-[0.2em] border-b-2 transition-all flex items-center gap-2 ${activeTab === 'pages' ? 'border-[#007ab2] text-[#007ab2]' : 'border-transparent text-slate-400 hover:text-slate-600'}`}
         >
            <ImageIcon className="w-3.5 h-3.5" /> Custom Pages
         </button>
      </div>

      <div className="p-8">
         {activeTab === "appearance" && (
           <div className="space-y-10 max-w-4xl">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                 <div className="space-y-3">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block">Journal Logo URL</label>
                    <input 
                      type="text" 
                      value={logoUrl}
                      onChange={e => setLogoUrl(e.target.value)}
                      placeholder="https://.../logo.png"
                      className="ojs-input font-bold"
                    />
                    <p className="text-[9px] text-slate-400 font-bold uppercase">The main logo displayed in the journal header.</p>
                 </div>
                 <div className="space-y-3">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block">Favicon URL</label>
                    <input 
                      type="text" 
                      value={faviconUrl}
                      onChange={e => setFaviconUrl(e.target.value)}
                      placeholder="https://.../favicon.ico"
                      className="ojs-input font-bold"
                    />
                    <p className="text-[9px] text-slate-400 font-bold uppercase">The small icon shown in the browser tab.</p>
                 </div>
              </div>

              <div className="space-y-4 pt-6 border-t border-slate-100">
                 <div className="flex items-center justify-between">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block">Page Footer Content</label>
                    <span className="text-[9px] font-bold text-[#007ab2] flex items-center gap-1 uppercase tracking-tighter"><PenTool className="w-2.5 h-2.5" /> Rich Text Enabled</span>
                 </div>
                 <RichTextEditor 
                    value={footerContent}
                    onChange={setFooterContent}
                    placeholder="Enter HTML or plain text for the journal's footer section..."
                 />
                 <p className="text-[9px] text-slate-400 font-bold uppercase italic mt-2">Commonly used for copyright info, ISSN details, and social links.</p>
              </div>

              <div className="pt-4 flex justify-end">
                <button 
                  onClick={handleSaveAppearance}
                  disabled={saving}
                  className="ojs-btn ojs-btn-primary px-8 flex items-center gap-2"
                >
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  Save Branding Settings
                </button>
              </div>
           </div>
         )}

         {activeTab === "menus" && (
            <NavigationMenuManager journalId={journal.id} />
         )}

         {activeTab === "style" && (
            <div className="space-y-12 max-w-4xl">
               {/* Color Palette section */}
               <section className="space-y-6">
                  <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                     <Palette className="w-4 h-4 text-[#007ab2]" />
                     <h4 className="text-[11px] font-black text-slate-800 uppercase tracking-[0.2em]">Color Palette</h4>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                     <div className="space-y-3">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block">Primary Color</label>
                        <div className="flex gap-3">
                           <input 
                              type="color" 
                              value={primaryColor}
                              onChange={e => setPrimaryColor(e.target.value)}
                              className="w-12 h-10 rounded-sm cursor-pointer border border-slate-200 p-1"
                           />
                           <input 
                              type="text" 
                              value={primaryColor}
                              onChange={e => setPrimaryColor(e.target.value)}
                              className="ojs-input font-mono flex-1 uppercase"
                           />
                        </div>
                        <p className="text-[9px] text-slate-400 font-bold uppercase tracking-tight">Main brand color for buttons, headings, and accents.</p>
                     </div>
                     <div className="space-y-3">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block">Accent Color</label>
                        <div className="flex gap-3">
                           <input 
                              type="color" 
                              value={accentColor}
                              onChange={e => setAccentColor(e.target.value)}
                              className="w-12 h-10 rounded-sm cursor-pointer border border-slate-200 p-1"
                           />
                           <input 
                              type="text" 
                              value={accentColor}
                              onChange={e => setAccentColor(e.target.value)}
                              className="ojs-input font-mono flex-1 uppercase"
                           />
                        </div>
                        <p className="text-[9px] text-slate-400 font-bold uppercase tracking-tight">Used for hover states and secondary highlights.</p>
                     </div>
                  </div>
               </section>

               {/* Typography section */}
               <section className="space-y-6">
                  <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                     <Type className="w-4 h-4 text-[#007ab2]" />
                     <h4 className="text-[11px] font-black text-slate-800 uppercase tracking-[0.2em]">Typography</h4>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                     <div className="space-y-3">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block">Heading Font</label>
                        <select 
                           value={headingFont}
                           onChange={e => setHeadingFont(e.target.value)}
                           className="ojs-input font-bold"
                        >
                           <option value="Inter">Inter (Sans-serif)</option>
                           <option value="'Playfair Display', serif">Playfair Display (Serif)</option>
                           <option value="'Roboto', sans-serif">Roboto (Modern)</option>
                           <option value="'Merriweather', serif">Merriweather (Classic)</option>
                        </select>
                        <p className="text-[9px] text-slate-400 font-bold uppercase tracking-tight">Used for article titles and section headers.</p>
                     </div>
                     <div className="space-y-3">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block">Body Font</label>
                        <select 
                           value={bodyFont}
                           onChange={e => setBodyFont(e.target.value)}
                           className="ojs-input font-bold"
                        >
                           <option value="Inter">Inter (Sans-serif)</option>
                           <option value="'Georgia', serif">Georgia (Reader Friendly)</option>
                           <option value="'Open Sans', sans-serif">Open Sans (Clean)</option>
                           <option value="'Crimson Text', serif">Crimson Text (Academic)</option>
                        </select>
                        <p className="text-[9px] text-slate-400 font-bold uppercase tracking-tight">Used for article abstracts and full text.</p>
                     </div>
                  </div>
               </section>

               {/* Social Media section */}
               <section className="space-y-6">
                  <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                     <Globe className="w-4 h-4 text-[#007ab2]" />
                     <h4 className="text-[11px] font-black text-slate-800 uppercase tracking-[0.2em]">Social Connections</h4>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                     <div className="space-y-2">
                        <div className="flex items-center gap-2 text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">
                           <Twitter className="w-3 h-3" /> Twitter / X URL
                        </div>
                        <input type="text" value={twitterUrl} onChange={e => setTwitterUrl(e.target.value)} placeholder="https://x.com/journal" className="ojs-input" />
                     </div>
                     <div className="space-y-2">
                        <div className="flex items-center gap-2 text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">
                           <Facebook className="w-3 h-3" /> Facebook Page
                        </div>
                        <input type="text" value={facebookUrl} onChange={e => setFacebookUrl(e.target.value)} placeholder="https://facebook.com/journal" className="ojs-input" />
                     </div>
                     <div className="space-y-2">
                        <div className="flex items-center gap-2 text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">
                           <Linkedin className="w-3 h-3" /> LinkedIn Profile
                        </div>
                        <input type="text" value={linkedinUrl} onChange={e => setLinkedinUrl(e.target.value)} placeholder="https://linkedin.com/company/journal" className="ojs-input" />
                     </div>
                     <div className="space-y-2">
                        <div className="flex items-center gap-2 text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">
                           <Instagram className="w-3 h-3" /> Instagram URL
                        </div>
                        <input type="text" value={instagramUrl} onChange={e => setInstagramUrl(e.target.value)} placeholder="https://instagram.com/journal" className="ojs-input" />
                     </div>
                  </div>
               </section>

               <div className="pt-8 flex justify-end border-t border-slate-100">
                  <button 
                    onClick={handleSaveAppearance}
                    disabled={saving}
                    className="ojs-btn ojs-btn-primary px-10 py-3 flex items-center gap-2 shadow-lg shadow-sky-100"
                  >
                    {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                    Update Style & Social Settings
                  </button>
               </div>
            </div>
         )}

         {activeTab === "pages" && (
            <StaticPagesManager journalId={journal.id} />
         )}
      </div>
    </div>
  );
}
