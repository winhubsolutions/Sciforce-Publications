"use client";

import { useState } from "react";
import { UserPlus, Globe, X, Save } from "lucide-react";
import { createSubscription } from "@/lib/actions/subscriptions";

export default function SubscriptionsClient({ journalId }: { journalId: string }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [type, setType] = useState<"INDIVIDUAL" | "INSTITUTIONAL">("INDIVIDUAL");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    
    try {
      await createSubscription({
        journalId,
        type,
        userId: formData.get("userId") as string,
        durationMonths: parseInt(formData.get("duration") as string),
        institutionalDetails: type === "INSTITUTIONAL" ? {
          name: formData.get("institutionName"),
          ipRanges: (formData.get("ipRanges") as string).split(",").map(s => s.trim())
        } : {}
      });
      setIsModalOpen(false);
    } catch (err) {
      console.error(err);
      alert("Failed to create subscription");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="flex gap-2">
          <button 
            onClick={() => { setType("INSTITUTIONAL"); setIsModalOpen(true); }}
            className="ojs-btn ojs-btn-secondary flex items-center gap-2"
          >
              <Globe className="w-3.5 h-3.5" /> IP Ranges
          </button>
          <button 
            onClick={() => { setType("INDIVIDUAL"); setIsModalOpen(true); }}
            className="ojs-btn ojs-btn-primary flex items-center gap-2"
          >
              <UserPlus className="w-3.5 h-3.5" /> Add Subscriber
          </button>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
              <div>
                 <h3 className="text-[11px] font-black text-slate-800 uppercase tracking-widest">New {type} Subscription</h3>
                 <p className="text-[10px] text-[#007ab2] font-black uppercase tracking-tight mt-0.5">Configure Access Rights</p>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 transition-colors">
                 <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              <div className="space-y-4">
                 {type === "INDIVIDUAL" ? (
                   <div className="space-y-2">
                     <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">User ID / Email</label>
                     <input name="userId" required className="ojs-input text-xs font-bold bg-slate-50 border-slate-200 focus:bg-white transition-all" placeholder="Enter user's primary ID..." />
                   </div>
                 ) : (
                   <>
                     <div className="space-y-2">
                       <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Institution Name</label>
                       <input name="institutionName" required className="ojs-input text-xs font-bold bg-slate-50 border-slate-200 focus:bg-white transition-all" placeholder="e.g. University of Science..." />
                     </div>
                     <div className="space-y-2">
                       <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">IP Ranges (Comma separated)</label>
                       <textarea name="ipRanges" required className="ojs-input text-xs font-bold bg-slate-50 border-slate-200 focus:bg-white transition-all min-h-[80px]" placeholder="192.168.1.1, 192.168.2.*" />
                     </div>
                   </>
                 )}

                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Duration (Months)</label>
                    <select name="duration" className="ojs-input text-xs font-bold bg-slate-50 border-slate-200 focus:bg-white transition-all">
                       <option value="12">12 Months (1 Year)</option>
                       <option value="24">24 Months (2 Year)</option>
                       <option value="6">6 Months</option>
                       <option value="0">Endless (Perpetual)</option>
                    </select>
                 </div>
              </div>

              <div className="pt-4 flex justify-end">
                <button 
                  disabled={loading}
                  className="ojs-btn ojs-btn-primary px-8 py-3 flex items-center gap-2 group"
                >
                   {loading ? (
                     <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                   ) : (
                     <Save className="w-4 h-4" />
                   )}
                   <span className="text-[10px] font-black uppercase tracking-widest">Create Subscription</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
