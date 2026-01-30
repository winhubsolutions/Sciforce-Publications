"use client";

import { useState } from "react";
import { Save, CreditCard, Shield } from "lucide-react";

export default function DistributionSettingsManager() {
  const [activeTab, setActiveTab] = useState("license");

  return (
    <div className="ojs-box bg-white overflow-hidden">
      <div className="ojs-box-header flex gap-6 px-6 bg-slate-50 border-b border-slate-200">
         {['license', 'indexing', 'payments', 'archiving'].map(tab => (
           <button 
             key={tab}
             onClick={() => setActiveTab(tab)}
             className={`py-3 text-[10px] font-black uppercase tracking-widest border-b-2 transition-all ${activeTab === tab ? 'border-[#007ab2] text-[#007ab2]' : 'border-transparent text-slate-400 hover:text-slate-600'}`}
           >
              {tab}
           </button>
         ))}
      </div>

      <div className="p-8">
         {activeTab === "license" && (
           <div className="space-y-8 max-w-3xl">
              <div className="bg-slate-50 border border-slate-200 p-4 border-l-4 border-l-[#007ab2] flex gap-3">
                 <Shield className="w-4 h-4 text-[#007ab2] shrink-0 mt-0.5" />
                 <p className="text-[11px] font-bold text-slate-600 uppercase tracking-tight">Permissions and licensing guidelines for published content.</p>
              </div>

              <div className="space-y-2">
                 <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Copyright Holder</label>
                 <select className="ojs-input font-bold">
                    <option>Author</option>
                    <option>Journal</option>
                    <option>Publisher</option>
                 </select>
              </div>

              <div className="space-y-2">
                 <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">License URL</label>
                 <input 
                    type="text" 
                    className="ojs-input font-mono"
                    defaultValue="http://creativecommons.org/licenses/by/4.0/"
                 />
                 <p className="text-[9px] text-slate-400 italic font-bold">Recommended: Creative Commons Attribution 4.0 International</p>
              </div>
           </div>
         )}

         {activeTab === "indexing" && (
            <div className="space-y-6 max-w-3xl">
               <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Search Engine Indexing</label>
                  <textarea 
                    rows={4}
                    className="ojs-input"
                    placeholder="Custom tags for search engines (meta tags)..."
                  />
               </div>

               <div className="space-y-4">
                  <h4 className="text-[11px] font-black text-slate-800 uppercase tracking-widest border-b border-slate-100 pb-2">OAI-PMH Harvest</h4>
                  <div className="flex items-center justify-between p-4 bg-slate-50 border border-slate-200">
                     <div>
                        <div className="text-[10px] font-black text-slate-800 uppercase">Endpoint Status</div>
                        <div className="text-[9px] text-emerald-600 font-bold uppercase tracking-tight">Active & Synchronized</div>
                     </div>
                     <code className="text-[10px] font-mono bg-white px-2 py-1 border border-slate-200">/oai</code>
                  </div>
               </div>
            </div>
         )}

         {activeTab === "payments" && (
            <div className="space-y-8 max-w-3xl">
               <div className="grid grid-cols-2 gap-8">
                  <div className="space-y-2">
                     <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Currency</label>
                     <select className="ojs-input font-bold">
                        <option>USD ($)</option>
                        <option>EUR (€)</option>
                        <option>GBP (£)</option>
                     </select>
                  </div>
                  <div className="space-y-2">
                     <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Payment Method</label>
                     <select className="ojs-input font-bold">
                        <option>Manual / Bank Wire</option>
                        <option>PayPal</option>
                        <option>Stripe (Connected)</option>
                     </select>
                  </div>
               </div>

               <div className="p-4 bg-slate-50 border border-slate-200 flex gap-4">
                  <CreditCard className="w-4 h-4 text-[#007ab2] mt-0.5" />
                  <div className="text-[11px] font-bold text-slate-600">
                    <p className="text-slate-800 font-black uppercase tracking-widest mb-1">Fee Configuration</p>
                    <p className="opacity-70 uppercase tracking-tighter">Article Processing Charges (APC) and Publication Fees are managed here.</p>
                  </div>
               </div>
            </div>
         )}

         {activeTab === "archiving" && (
            <div className="space-y-6 max-w-3xl">
               <h4 className="text-[11px] font-black text-slate-800 uppercase tracking-widest border-b border-slate-100 pb-2">Long-term Preservation</h4>
               <div className="space-y-4">
                  {['LOCKSS', 'CLOCKSS', 'PKP PN'].map(service => (
                     <label key={service} className="flex items-center justify-between p-4 border border-slate-100 hover:bg-slate-50 cursor-pointer group">
                        <div className="flex items-center gap-3">
                           <input type="checkbox" className="w-3.5 h-3.5 border-slate-300 rounded-sm text-[#007ab2] focus:ring-[#007ab2]" />
                           <span className="text-[11px] font-black text-slate-700 group-hover:text-[#007ab2] transition-colors">{service} Network</span>
                        </div>
                        <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest">Not Enabled</span>
                     </label>
                  ))}
               </div>
            </div>
         )}

         <div className="pt-8 border-t border-slate-100 flex justify-end">
            <button className="ojs-btn ojs-btn-primary flex items-center gap-2">
               <Save className="w-3.5 h-3.5" /> Save Distribution Configuration
            </button>
         </div>
      </div>
    </div>
  );
}
