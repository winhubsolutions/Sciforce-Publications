"use client";

import { useState } from "react";
import { Save, User, Mail, Globe, Landmark, Loader2 } from "lucide-react";

interface ProfileFormProps {
  user: {
    id: string;
    fullName: string;
    email: string;
    affiliation: string | null;
    country: string | null;
  };
}

export default function ProfileForm({ user }: ProfileFormProps) {
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    fullName: user.fullName,
    email: user.email,
    affiliation: user.affiliation || "",
    country: user.country || "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    // Simulate API call for now since we're focusing on UI/Structure
    setTimeout(() => {
      setSaving(false);
      alert("Profile updated successfully (Simulation)");
    }, 1000);
  };

  return (
    <div className="ojs-box bg-white overflow-hidden shadow-sm max-w-2xl">
      <div className="ojs-box-header flex items-center gap-2">
        <User className="w-4 h-4 text-[#007ab2]" />
        <span>PROFILE DETAILS</span>
      </div>
      
      <form onSubmit={handleSubmit} className="p-8 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Full Name</label>
            <div className="relative">
              <User className="absolute left-3 top-2.5 w-3.5 h-3.5 text-slate-400" />
              <input 
                type="text"
                value={formData.fullName}
                onChange={e => setFormData({...formData, fullName: e.target.value})}
                className="ojs-input pl-10 font-bold"
                placeholder="Enter your full name"
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Email Address</label>
            <div className="relative opacity-70">
              <Mail className="absolute left-3 top-2.5 w-3.5 h-3.5 text-slate-400" />
              <input 
                type="email"
                value={formData.email}
                disabled
                className="ojs-input pl-10 font-bold bg-slate-50 cursor-not-allowed"
              />
            </div>
            <p className="text-[9px] text-slate-400 italic">Email cannot be changed.</p>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Affiliation</label>
            <div className="relative">
              <Landmark className="absolute left-3 top-2.5 w-3.5 h-3.5 text-slate-400" />
              <input 
                type="text"
                value={formData.affiliation}
                onChange={e => setFormData({...formData, affiliation: e.target.value})}
                className="ojs-input pl-10 font-bold"
                placeholder="University or Company"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Country</label>
            <div className="relative">
              <Globe className="absolute left-3 top-2.5 w-3.5 h-3.5 text-slate-400" />
              <input 
                type="text"
                value={formData.country}
                onChange={e => setFormData({...formData, country: e.target.value})}
                className="ojs-input pl-10 font-bold"
                placeholder="Choose country"
              />
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-100 flex justify-end">
          <button 
            type="submit"
            disabled={saving}
            className="ojs-btn ojs-btn-primary px-8 flex items-center gap-2"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Update Profile
          </button>
        </div>
      </form>
    </div>
  );
}
