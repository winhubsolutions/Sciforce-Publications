"use client";

import { useState, useEffect } from "react";
import { Save, Loader2 } from "lucide-react";
import { updateSiteSettings, getSiteSettings } from "@/app/actions/site-settings-actions";

export default function SiteSettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState<any>({});

  useEffect(() => {
    getSiteSettings().then(data => {
        setSettings(data);
        setLoading(false);
    });
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      setSaving(true);
      const formData = new FormData(e.currentTarget);
      // Manually append checkbox if not checked (forms don't send unchecked checkboxes)
      if (!e.currentTarget.showHeroSection.checked) {
          formData.append("showHeroSection", "false"); 
      } else {
           formData.append("showHeroSection", "true"); 
      }
      
      await updateSiteSettings(formData);
      setSaving(false);
      alert("Settings saved successfully!");
  };

  if (loading) return <div className="p-8 text-center text-slate-500">Loading settings...</div>;

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold text-slate-800 mb-6">Site Settings</h2>
      
      <div className="bg-white border border-slate-200 shadow-sm rounded-sm p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* Site Setup */}
            <div className="space-y-4">
                <h3 className="font-bold text-lg text-slate-700 border-b border-slate-200 pb-2">Global Identity</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <label className="block">
                        <span className="text-sm font-bold text-slate-600 block mb-1">Site Title</span>
                        <input name="siteTitle" type="text" defaultValue={settings.siteTitle} className="w-full border border-slate-300 px-3 py-2 text-sm rounded-sm focus:border-blue-500 outline-none" />
                    </label>
                     <label className="block">
                        <span className="text-sm font-bold text-slate-600 block mb-1">Contact Email</span>
                        <input name="contactEmail" type="email" defaultValue={settings.contactEmail} className="w-full border border-slate-300 px-3 py-2 text-sm rounded-sm focus:border-blue-500 outline-none" />
                    </label>
                </div>
            </div>

            {/* Homepage Hero */}
            <div className="space-y-4 pt-4">
                <h3 className="font-bold text-lg text-slate-700 border-b border-slate-200 pb-2">Homepage Hero Section</h3>
                
                <label className="flex items-center gap-2">
                    <input type="checkbox" name="showHeroSection" defaultChecked={settings.showHeroSection} className="w-4 h-4 text-blue-600" />
                    <span className="text-sm font-bold text-slate-700">Show Hero Banner on Homepage</span>
                </label>

                <label className="block">
                    <span className="text-sm font-bold text-slate-600 block mb-1">Hero Title</span>
                    <input name="heroTitle" type="text" defaultValue={settings.heroTitle} className="w-full border border-slate-300 px-3 py-2 text-sm rounded-sm focus:border-blue-500 outline-none" />
                </label>

                 <label className="block">
                    <span className="text-sm font-bold text-slate-600 block mb-1">Hero Description</span>
                    <textarea name="heroDescription" rows={3} className="w-full border border-slate-300 px-3 py-2 text-sm rounded-sm focus:border-blue-500 outline-none" defaultValue={settings.heroDescription}></textarea>
                </label>
            </div>

             {/* Footer */}
            <div className="pt-6 border-t border-slate-100 flex justify-end">
                <button 
                    type="submit" 
                    disabled={saving}
                    className="bg-[#007ab2] text-white px-5 py-2 rounded-sm font-medium flex items-center gap-2 hover:bg-[#006a9b] transition-colors disabled:opacity-70"
                >
                    {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                    Save Settings
                </button>
            </div>
        </form>
      </div>
    </div>
  );
}
