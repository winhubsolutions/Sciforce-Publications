"use client";

import SiteSettingsManager from "@/components/settings/SiteSettingsManager";

export default function WebsiteSettingsPage() {
  return (
    <div className="p-8 max-w-6xl mx-auto">
      <h2 className="text-2xl font-bold text-slate-800 mb-6 tracking-tight">Website Appearance</h2>
      <SiteSettingsManager initialTab="theme" />
    </div>
  );
}
