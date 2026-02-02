"use client";

import { useState, useEffect } from "react";
import { X, Check } from "lucide-react";

interface Author {
  name: string;
  email: string;
  role: string;
  primary?: boolean;
  affiliation?: string;
  country?: string;
  userGroupId?: string;
}

interface ContributorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (author: Author) => void;
  author?: Author | null;
}

export default function ContributorModal({ isOpen, onClose, onSave, author }: ContributorModalProps) {
  const [formData, setFormData] = useState<Author>({
    name: "",
    email: "",
    role: "Author",
    primary: false,
    affiliation: "",
    country: "",
  });

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      setFormData(author || {
        name: "",
        email: "",
        role: "Author",
        primary: false,
        affiliation: "",
        country: "",
      });
    }
  }, [author, isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#ddd] bg-[#f8f8f8]">
          <h3 className="text-[14px] font-bold text-[#333]">
            {author ? "Edit Contributor" : "Add Contributor"}
          </h3>
          <button onClick={onClose} className="text-[#999] hover:text-[#333]">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">Full Name *</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="ojs-input w-full"
                placeholder="John Doe"
              />
            </div>
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">Email Address *</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="ojs-input w-full"
                placeholder="john@example.com"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">Affiliation</label>
              <input
                type="text"
                value={formData.affiliation}
                onChange={(e) => setFormData({ ...formData, affiliation: e.target.value })}
                className="ojs-input w-full"
                placeholder="University / Organization"
              />
            </div>
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">Country</label>
              <input
                type="text"
                value={formData.country}
                onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                className="ojs-input w-full"
                placeholder="Select Country"
              />
            </div>
          </div>

          <div className="space-y-3 pt-2">
             <label className="flex items-start gap-3 cursor-pointer group">
                <div className="relative mt-0.5">
                   <input 
                      type="checkbox" 
                      className="peer sr-only"
                      checked={formData.primary}
                      onChange={(e) => setFormData({ ...formData, primary: e.target.checked })}
                   />
                   <div className="w-5 h-5 border-2 border-[#ddd] rounded peer-checked:bg-[#007ab2] peer-checked:border-[#007ab2] transition-all" />
                   <Check className="absolute top-0.5 left-0.5 w-4 h-4 text-white opacity-0 peer-checked:opacity-100 transition-opacity" />
                </div>
                <div>
                   <span className="text-[13px] font-bold text-slate-700">Primary Contact</span>
                   <p className="text-[11px] text-slate-500 italic mt-0.5">Should this contributor be considered the primary contact for this submission?</p>
                </div>
             </label>
          </div>

          <div className="space-y-2">
             <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">Role</label>
             <select 
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                className="ojs-input w-full"
             >
                <option value="Author">Author</option>
                <option value="Translator">Translator</option>
                <option value="Editor">Editor</option>
             </select>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-[#ddd] bg-[#f8f8f8] flex justify-end gap-3">
          <button onClick={onClose} className="ojs-btn ojs-btn-secondary">
            Cancel
          </button>
          <button 
            onClick={() => onSave(formData)} 
            disabled={!formData.name || !formData.email}
            className="ojs-btn ojs-btn-primary"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
