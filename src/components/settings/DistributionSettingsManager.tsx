"use client";

import { useState } from "react";
import { Save, Shield, Info, ExternalLink } from "lucide-react";
import { updateJournalSettings } from "@/lib/actions/journal";
import { Prisma } from "@prisma/client";

export default function DistributionSettingsManager({ 
  journalId, 
  initialSettings 
}: { 
  journalId: string;
  initialSettings: Prisma.JsonValue | any;
}) {
  const [activeTab, setActiveTab] = useState("license");
  const [saving, setSaving] = useState(false);
  
  // State for settings
  const [settings, setSettings] = useState({
    apc_amount: initialSettings?.apc_amount || 0,
    apc_currency: initialSettings?.apc_currency || "USD",
    license_url: initialSettings?.license_url || "http://creativecommons.org/licenses/by/4.0/",
    copyright_holder: initialSettings?.copyright_holder || "Author",
    indexing_tags: initialSettings?.indexing_tags || "",
    apc_instructions: initialSettings?.apc_instructions || ""
  });

  const tabs = [
    { id: 'license', label: 'License' },
    { id: 'indexing', label: 'Indexing' },
    { id: 'payments', label: 'Payments' },
    { id: 'archiving', label: 'Archiving' }
  ];

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateJournalSettings(journalId, settings);
      alert("Distribution settings saved successfully.");
    } catch (error) {
      console.error(error);
      alert("Failed to save settings.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200/60 overflow-hidden transition-all duration-300">
      {/* Tabs Header */}
      <div className="flex justify-start gap-10 px-8 border-b border-slate-100 bg-slate-50/50">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`py-3 text-[11px] font-black uppercase tracking-[0.15em] transition-all relative ${
              activeTab === tab.id
                ? "text-[#007ab2]"
                : "text-slate-400 hover:text-slate-600"
            }`}
          >
            {tab.label}
            {activeTab === tab.id && (
              <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-12 h-[3px] bg-[#007ab2] rounded-t-full" />
            )}
          </button>
        ))}
      </div>

      <div className="p-7">
        <div className="min-h-[240px]">
          {activeTab === "license" && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
              <div className="bg-blue-50/50 border border-blue-100 p-5 rounded-lg flex gap-4">
                <Shield className="w-5 h-5 text-[#007ab2] shrink-0" />
                <div>
                  <h4 className="text-[12px] font-bold text-slate-800 uppercase tracking-tight">Licensing Guidelines</h4>
                  <p className="text-[12px] text-slate-500 mt-1 leading-relaxed">
                    Set the default copyright and licensing terms for all published content in this journal.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.1em]">Copyright Holder</label>
                  <select 
                    className="ojs-input font-bold bg-slate-50 border-slate-200 focus:bg-white transition-all"
                    value={settings.copyright_holder}
                    onChange={(e) => setSettings({ ...settings, copyright_holder: e.target.value })}
                  >
                    <option value="Author">Author</option>
                    <option value="Journal">Journal</option>
                    <option value="Publisher">Publisher</option>
                  </select>
                </div>

                <div className="space-y-3">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.1em]">Copyright Year</label>
                  <select className="ojs-input font-bold bg-slate-50 border-slate-200 focus:bg-white transition-all">
                    <option>Year of Publication</option>
                    <option>Year of Submission</option>
                  </select>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.1em]">License URL</label>
                  <a href="#" className="text-[10px] font-bold text-[#007ab2] flex items-center gap-1 hover:underline">
                    View Licenses <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
                <input
                  type="text"
                  className="ojs-input font-mono bg-slate-50 border-slate-200 focus:bg-white transition-all"
                  value={settings.license_url}
                  onChange={(e) => setSettings({ ...settings, license_url: e.target.value })}
                />
                <p className="text-[11px] text-slate-400 italic">
                  Recommended: <span className="text-slate-600 font-semibold">Creative Commons Attribution 4.0 International</span>
                </p>
              </div>
            </div>
          )}

          {activeTab === "indexing" && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
              <div className="space-y-4">
                <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.1em]">Search Engine Indexing</label>
                <textarea
                  rows={5}
                  value={settings.indexing_tags}
                  onChange={(e) => setSettings({ ...settings, indexing_tags: e.target.value })}
                  className="ojs-input min-h-[120px] resize-none border-slate-200 bg-slate-50/30 focus:bg-white focus:ring-2 focus:ring-blue-50 transition-all placeholder:text-slate-300"
                  placeholder="Custom tags for search engines (meta tags)..."
                />
              </div>

              <div className="pt-4 space-y-4">
                <label className="text-[10px] font-black text-slate-800 uppercase tracking-[0.1em]">OAI-PMH Harvest</label>
                <div className="flex items-center justify-between p-6 rounded-xl bg-slate-50/50 border border-slate-100 hover:border-slate-200 transition-all group">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-emerald-50 flex items-center justify-center">
                       <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                    </div>
                    <div>
                      <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Endpoint Status</div>
                      <div className="text-[12px] text-emerald-600 font-black uppercase tracking-tight flex items-center gap-1.5">
                        Active & Synchronized
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <code className="text-[11px] font-mono bg-white px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 shadow-sm group-hover:shadow-md transition-all">
                      /oai
                    </code>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "payments" && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.1em]">Currency</label>
                  <select 
                    className="ojs-input font-bold bg-slate-50 border-slate-200"
                    value={settings.apc_currency}
                    onChange={(e) => setSettings({ ...settings, apc_currency: e.target.value })}
                  >
                    <option value="USD">USD ($)</option>
                    <option value="EUR">EUR (€)</option>
                    <option value="GBP">GBP (£)</option>
                  </select>
                </div>
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.1em]">Payment Method</label>
                  <select className="ojs-input font-bold bg-slate-50 border-slate-200">
                    <option>Manual / Bank Wire</option>
                    <option>PayPal</option>
                    <option>Stripe (Connected)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.1em]">Article Processing Charge (APC)</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold">$</span>
                    <input
                      type="number"
                      className="ojs-input pl-7 font-bold bg-slate-50 border-slate-200"
                      value={settings.apc_amount}
                      onChange={(e) => setSettings({ ...settings, apc_amount: parseFloat(e.target.value) })}
                    />
                  </div>
                </div>
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.1em]">Payment Instructions (Manual)</label>
                  <input
                    type="text"
                    className="ojs-input text-[11px] font-bold bg-slate-50 border-slate-200"
                    placeholder="e.g. Bank Transfer details..."
                    value={settings.apc_instructions}
                    onChange={(e) => setSettings({ ...settings, apc_instructions: e.target.value })}
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === "archiving" && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                <div className="w-8 h-8 rounded-lg bg-orange-100 flex items-center justify-center">
                  <Info className="w-4 h-4 text-orange-600" />
                </div>
                <div>
                  <h4 className="text-[11px] font-black text-slate-800 uppercase tracking-widest">Long-term Preservation</h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">Enable digital archiving services to ensure long-term accessibility.</p>
                </div>
              </div>
              
              <div className="grid grid-cols-1 gap-4">
                {['LOCKSS', 'CLOCKSS', 'PKP PN'].map(service => (
                  <label key={service} className="flex items-center justify-between p-5 rounded-xl border border-slate-100 hover:border-[#007ab2]/30 hover:bg-blue-50/10 cursor-pointer group transition-all">
                    <div className="flex items-center gap-4">
                      <div className="w-5 h-5 border-2 border-slate-200 rounded flex items-center justify-center group-hover:border-[#007ab2] transition-all">
                        <input type="checkbox" className="hidden" />
                      </div>
                      <span className="text-[12px] font-bold text-slate-700 group-hover:text-[#007ab2] transition-colors">{service} Network</span>
                    </div>
                    <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest group-hover:text-slate-400 transition-all">Status: Not Enabled</span>
                  </label>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Action Button */}
        <div className="mt-8 flex justify-end">
          <button
            onClick={handleSave}
            disabled={saving}
            className={`ojs-btn ojs-btn-primary px-8 py-3.5 flex items-center gap-3 shadow-lg shadow-blue-100 transition-all hover:scale-[1.02] active:scale-[0.98] ${saving ? 'opacity-80' : ''}`}
          >
            {saving ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            <span className="text-[11px] font-black uppercase tracking-[0.1em]">Save Distribution Configuration</span>
          </button>
        </div>
      </div>
    </div>
  );
}
