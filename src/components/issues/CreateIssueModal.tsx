"use client";

import { useState } from "react";
import { X, Globe, Image as ImageIcon, Bold, Italic as ItalicIcon, Underline as UnderlineIcon, Link as LinkIcon, Upload, HelpCircle } from "lucide-react";

interface CreateIssueModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: { volume: number; number: number; year: number; title: string }) => Promise<void>;
}

export default function CreateIssueModal({ isOpen, onClose, onSubmit }: CreateIssueModalProps) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    volume: new Date().getFullYear() - 2023 + 1,
    number: 1,
    year: new Date().getFullYear(),
    title: "",
    description: "",
    urlPath: "",
    showVolume: true,
    showNumber: true,
    showYear: true,
    showTitle: true
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onSubmit({
        volume: formData.volume,
        number: formData.number,
        year: formData.year,
        title: formData.title
      });
      onClose();
    } catch (error) {
      console.error("Failed to create issue", error);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-sm shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
           <h2 className="text-xl font-bold text-slate-800">Create Issue</h2>
           <div className="flex items-center gap-4">
              <button className="flex items-center gap-1 text-[#007ab2] text-sm font-bold hover:underline">
                 <HelpCircle className="w-4 h-4" /> Help
              </button>
              <button onClick={onClose} className="text-slate-500 hover:text-slate-700">
                 <X className="w-6 h-6" />
              </button>
           </div>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-8">
          
          {/* Identification */}
          <div className="space-y-4">
             <h3 className="text-lg font-bold text-slate-900">Identification</h3>
             
             <div className="grid grid-cols-3 gap-6">
                <div>
                   <input 
                      type="number" 
                      className="ojs-input w-full"
                      value={formData.volume}
                      onChange={e => setFormData({...formData, volume: parseInt(e.target.value)})}
                   />
                   <label className="text-sm font-medium italic text-slate-500 mt-1 block">Volume</label>
                </div>
                <div>
                   <input 
                      type="number" 
                      className="ojs-input w-full"
                      value={formData.number}
                      onChange={e => setFormData({...formData, number: parseInt(e.target.value)})}
                   />
                   <label className="text-sm font-medium italic text-slate-500 mt-1 block">Number</label>
                </div>
                <div>
                   <input 
                      type="number" 
                      className="ojs-input w-full"
                      value={formData.year}
                      onChange={e => setFormData({...formData, year: parseInt(e.target.value)})}
                   />
                   <label className="text-sm font-medium italic text-slate-500 mt-1 block">Year</label>
                </div>
             </div>

             <div>
                <div className="relative">
                   <input 
                      type="text" 
                      className="ojs-input w-full pr-10"
                      value={formData.title}
                      onChange={e => setFormData({...formData, title: e.target.value})}
                   />
                   <Globe className="w-5 h-5 text-slate-400 absolute right-3 top-2.5" />
                </div>
                <label className="text-sm font-medium italic text-slate-500 mt-1 block">Title</label>
             </div>

             <div className="flex items-center gap-6 pt-2">
                {[
                  { label: "Volume", key: "showVolume" },
                  { label: "Number", key: "showNumber" },
                  { label: "Year", key: "showYear" },
                  { label: "Title", key: "showTitle" }
                ].map(item => (
                   <label key={item.key} className="flex items-center gap-2 cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={(formData as any)[item.key]}
                        onChange={e => setFormData({...formData, [item.key]: e.target.checked})}
                        className="w-4 h-4 rounded-sm border-slate-300 text-[#007ab2] focus:ring-[#007ab2]"
                      />
                      <span className="text-sm text-slate-700 font-medium">{item.label}</span>
                   </label>
                ))}
             </div>
          </div>

          {/* Description */}
          <div className="space-y-2">
             <h3 className="text-lg font-bold text-slate-900">Description</h3>
             <div className="border border-slate-300 rounded-sm">
                <div className="flex items-center gap-1 p-2 border-b border-slate-200 bg-slate-50">
                   <button type="button" className="p-1.5 hover:bg-slate-200 rounded text-slate-600"><Bold className="w-4 h-4" /></button>
                   <button type="button" className="p-1.5 hover:bg-slate-200 rounded text-slate-600"><ItalicIcon className="w-4 h-4" /></button>
                   <button type="button" className="p-1.5 hover:bg-slate-200 rounded text-slate-600"><UnderlineIcon className="w-4 h-4" /></button>
                   <div className="w-px h-4 bg-slate-300 mx-1" />
                   <button type="button" className="p-1.5 hover:bg-slate-200 rounded text-slate-600"><LinkIcon className="w-4 h-4" /></button>
                   <button type="button" className="p-1.5 hover:bg-slate-200 rounded text-slate-600"><ImageIcon className="w-4 h-4" /></button>
                   <div className="flex-1" />
                   <button type="button" className="p-1.5 hover:bg-slate-200 rounded text-slate-400"><Globe className="w-4 h-4" /></button>
                </div>
                <textarea 
                   className="w-full p-4 h-32 outline-none resize-y text-slate-800 text-sm"
                   value={formData.description}
                   onChange={e => setFormData({...formData, description: e.target.value})}
                />
             </div>
          </div>

          {/* Cover Image */}
          <div className="space-y-2">
             <h3 className="text-lg font-bold text-slate-900">Cover image</h3>
             <div className="border-2 border-dashed border-slate-300 rounded-sm p-8 flex items-center justify-between bg-slate-50/50">
                <span className="text-slate-500 font-medium">Drag and drop a file here to begin upload</span>
                <button type="button" className="ojs-btn bg-white border border-[#007ab2] text-[#007ab2] hover:bg-[#007ab2] hover:text-white transition-colors">
                   Upload File
                </button>
             </div>
          </div>

          {/* URL Path */}
          <div className="space-y-1">
             <h3 className="text-lg font-bold text-slate-900">URL Path</h3>
             <input 
                type="text" 
                className="ojs-input w-full max-w-md"
                value={formData.urlPath}
                onChange={e => setFormData({...formData, urlPath: e.target.value})}
             />
             <p className="text-sm font-medium italic text-slate-500">An optional path to use in the URL instead of the ID.</p>
          </div>

          {/* Footer */}
          <div className="flex justify-end gap-3 pt-4">
            <button 
              type="submit" 
              disabled={loading}
              className="ojs-btn ojs-btn-primary px-6 py-2 text-base"
            >
              {loading ? "Saving..." : "Save"}
            </button>
            <button 
              type="button" 
              onClick={onClose}
              className="ojs-btn text-[#b91c1c] hover:bg-red-50 px-6 py-2 text-base border-transparent"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
