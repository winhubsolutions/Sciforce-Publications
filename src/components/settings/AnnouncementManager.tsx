"use client";

import { useState, useEffect } from "react";
import { Megaphone, Plus, Trash2, Edit2, Calendar, Globe, X, Bold, Italic as ItalicIcon, Link as LinkIcon, Image as ImageIcon, List, AlignLeft, Search, Eye } from "lucide-react";
import { getAnnouncements, createAnnouncement, deleteAnnouncement } from "@/app/actions/news-actions";
import { format } from "date-fns";
import Link from "next/link";

interface Announcement {
  id: string;
  title: string;
  content: string;
  shortDescription?: string | null;
  datePosted: Date;
  dateExpire?: Date | null;
  isPublic: boolean;
  type?: string | null;
}

export default function AnnouncementManager({ journalId }: { journalId: string }) {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("English");
  const [mainTab, setMainTab] = useState<"Announcements" | "Types">("Announcements");
  const [searchQuery, setSearchQuery] = useState("");
  
  const [formData, setFormData] = useState<{
    title: string;
    shortDescription: string;
    content: string;
    dateExpire: string;
    isPublic: boolean;
    sendEmail: boolean;
    type: string;
  }>({
    title: "",
    shortDescription: "",
    content: "",
    dateExpire: "",
    isPublic: true,
    sendEmail: false,
    type: "News"
  });

  useEffect(() => {
    async function load() {
      const data = await getAnnouncements(journalId);
      setAnnouncements(data as unknown as Announcement[]);
      setLoading(false);
    }
    load();
  }, [journalId]);

  const handleCreate = async () => {
    await createAnnouncement(journalId, {
      title: formData.title,
      content: formData.content,
      shortDescription: formData.shortDescription,
      dateExpire: formData.dateExpire ? new Date(formData.dateExpire) : undefined,
      isPublic: formData.isPublic
    });
    
    if (formData.sendEmail) {
        console.log("Triggering email notification...");
    }

    setIsModalOpen(false);
    setFormData({ 
        title: "", 
        shortDescription: "", 
        content: "", 
        dateExpire: "", 
        isPublic: true, 
        sendEmail: false, 
        type: "News" 
    });
    
    // Refresh list
    const data = await getAnnouncements(journalId);
    setAnnouncements(data as unknown as Announcement[]);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this announcement?")) return;
    await deleteAnnouncement(id);
    setAnnouncements(prev => prev.filter(a => a.id !== id));
  };

  const filteredAnnouncements = announcements.filter(a => 
    a.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) return <div className="p-20 text-center text-slate-400 font-bold uppercase tracking-widest text-xs animate-pulse">Synchronizing Announcements...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Announcements</h2>
      </div>

      <div className="relative">
         {/* Main Tabs */}
         <div className="flex items-end border-b border-transparent">
             <button 
               onClick={() => setMainTab("Announcements")}
               className={`px-4 py-2 text-sm font-bold rounded-t-sm transition-colors ${mainTab === 'Announcements' ? 'bg-white text-slate-800 shadow-sm border-t-2 border-[#007ab2]' : 'bg-transparent text-slate-500 hover:bg-white/50'}`}
             >
                Announcements
             </button>
             <button 
               onClick={() => setMainTab("Types")}
               className={`px-4 py-2 text-sm font-bold rounded-t-sm transition-colors ${mainTab === 'Types' ? 'bg-white text-slate-800 shadow-sm border-t-2 border-[#007ab2]' : 'bg-transparent text-slate-500 hover:bg-white/50'}`}
             >
                Announcement Types
             </button>
         </div>

         {/* Content Box */}
         <div className="bg-white p-6 shadow-sm rounded-b-sm rounded-tr-sm min-h-[300px]">
             {mainTab === "Announcements" ? (
                 <>
                    {/* Toolbar */}
                    <div className="flex items-center justify-between mb-8 border-b border-slate-100 pb-4">
                        <h3 className="text-lg font-bold text-slate-800">Announcements</h3>
                        <div className="flex items-center gap-2">
                           <div className="ojs-input-wrapper">
                              <Search className="w-4 h-4" />
                              <input 
                                 type="text" 
                                 placeholder="Search" 
                                 className="ojs-input"
                                 value={searchQuery}
                                 onChange={e => setSearchQuery(e.target.value)}
                              />
                           </div>
                           <button 
                              onClick={() => setIsModalOpen(true)}
                              className="text-[#007ab2] font-bold text-sm bg-white border border-slate-300 px-3 py-1.5 hover:bg-slate-50 ml-2 shadow-sm whitespace-nowrap"
                           >
                             Add Announcement
                           </button>
                        </div>
                    </div>

                    {/* List */}
                    <div className="divide-y divide-slate-100 border border-slate-200 rounded-sm">
                        {filteredAnnouncements.length === 0 ? (
                            <div className="p-8 text-center text-slate-400 italic text-sm">No announcements found.</div>
                        ) : (
                            filteredAnnouncements.map(ann => (
                                <div key={ann.id} className="p-4 flex items-center justify-between hover:bg-slate-50 group transition-colors">
                                    <div className="space-y-1">
                                        <div className="font-medium text-slate-700 text-sm group-hover:text-[#007ab2] group-hover:underline cursor-pointer">
                                            {ann.title}
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-1 opacity-100">
                                        <button className="text-[#007ab2] font-bold text-xs bg-white border border-slate-200 px-2.5 py-1 hover:bg-slate-50 hover:border-[#007ab2]">
                                            View
                                        </button>
                                        <button className="text-[#007ab2] font-bold text-xs bg-white border border-slate-200 px-2.5 py-1 hover:bg-slate-50 hover:border-[#007ab2]">
                                            Edit
                                        </button>
                                        <button 
                                            onClick={() => handleDelete(ann.id)}
                                            className="text-[#b91c1c] font-bold text-xs bg-white border border-slate-200 px-2.5 py-1 hover:bg-red-50 hover:border-red-200"
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                 </>
             ) : (
                 // Announcement Types Stub
                 <div className="text-center py-12">
                     <p className="text-slate-400 italic mb-4">No announcement types defined.</p>
                     <button className="text-[#007ab2] font-bold text-sm border border-slate-300 px-3 py-1 bg-white hover:bg-slate-50">
                        Add Announcement Type
                     </button>
                 </div>
             )}
         </div>
      </div>

      {isModalOpen && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px] z-50 flex items-center justify-center p-4">
              <div className="bg-white rounded-sm border border-slate-300 shadow-2xl w-full max-w-4xl h-[90vh] flex flex-col">
                  {/* Header */}
                  <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
                      <h2 className="text-lg font-bold text-slate-800">Add Announcement</h2>
                      <button onClick={() => setIsModalOpen(false)} className="text-slate-500 hover:text-slate-700">
                          <X className="w-5 h-5" />
                      </button>
                  </div>

                  {/* Tabs */}
                  <div className="flex justify-end gap-1 px-6 pt-2 border-b border-slate-200">
                      {['Spanish', 'French', 'Portuguese', 'English'].map(lang => (
                          <button 
                            key={lang}
                            onClick={() => setActiveTab(lang)}
                            className={`px-4 py-2 text-xs font-bold uppercase transition-colors ${activeTab === lang ? 'text-[#007ab2] border-b-2 border-[#007ab2]' : 'text-slate-500 hover:text-slate-700'}`}
                          >
                            {lang}
                          </button>
                      ))}
                  </div>

                  {/* Content (Scrollable) */}
                  <div className="p-8 overflow-y-auto flex-1 space-y-6">
                      
                      {/* Title */}
                      <div className="space-y-1">
                          <label className="text-sm font-bold text-slate-700">Title</label>
                          <div className="ojs-input-wrapper">
                             <Globe className="w-4 h-4" />
                             <input 
                                type="text" 
                                className="ojs-input w-full" 
                                value={formData.title}
                                onChange={(e) => setFormData({...formData, title: e.target.value})}
                             />
                          </div>
                      </div>

                      {/* Short Description */}
                      <div className="space-y-1">
                          <label className="text-sm font-bold text-slate-700">Short Description</label>
                          <p className="text-xs text-slate-500">A brief description to appear along with the announcement title.</p>
                          <div className="border border-slate-300 rounded-sm">
                             <div className="flex items-center gap-1 p-1 border-b border-slate-200 bg-slate-50">
                                <button className="p-1 hover:bg-slate-200 rounded"><Bold className="w-3.5 h-3.5" /></button>
                                <button className="p-1 hover:bg-slate-200 rounded"><ItalicIcon className="w-3.5 h-3.5" /></button>
                                <div className="w-px h-4 bg-slate-300 mx-1"></div>
                                <button className="p-1 hover:bg-slate-200 rounded"><List className="w-3.5 h-3.5" /></button>
                                <button className="p-1 hover:bg-slate-200 rounded"><LinkIcon className="w-3.5 h-3.5" /></button>
                                <button className="p-1 hover:bg-slate-200 rounded"><ImageIcon className="w-3.5 h-3.5" /></button>
                             </div>
                             <textarea 
                                className="w-full p-4 h-24 outline-none resize-none text-sm"
                                value={formData.shortDescription}
                                onChange={(e) => setFormData({...formData, shortDescription: e.target.value})}
                             />
                             <div className="bg-slate-50 border-t border-slate-200 p-1 flex justify-end">
                                <Globe className="w-3.5 h-3.5 text-slate-400" />
                             </div>
                          </div>
                      </div>

                      {/* Full Announcement */}
                      <div className="space-y-1">
                          <label className="text-sm font-bold text-slate-700">Announcement</label>
                          <p className="text-xs text-slate-500">The full text of the announcement.</p>
                          <div className="border border-slate-300 rounded-sm">
                             <div className="flex items-center gap-1 p-1 border-b border-slate-200 bg-slate-50">
                                <button className="p-1 hover:bg-slate-200 rounded"><Bold className="w-3.5 h-3.5" /></button>
                                <button className="p-1 hover:bg-slate-200 rounded"><ItalicIcon className="w-3.5 h-3.5" /></button>
                                <div className="w-px h-4 bg-slate-300 mx-1"></div>
                                <button className="p-1 hover:bg-slate-200 rounded"><LinkIcon className="w-3.5 h-3.5" /></button>
                                <button className="p-1 hover:bg-slate-200 rounded"><ImageIcon className="w-3.5 h-3.5" /></button>
                             </div>
                             <textarea 
                                className="w-full p-4 h-40 outline-none resize-y text-sm"
                                value={formData.content}
                                onChange={(e) => setFormData({...formData, content: e.target.value})}
                             />
                             <div className="bg-slate-50 border-t border-slate-200 p-1 flex justify-end">
                                <Globe className="w-3.5 h-3.5 text-slate-400" />
                             </div>
                          </div>
                      </div>

                      {/* Expiry Date */}
                      <div className="space-y-1">
                          <label className="text-sm font-bold text-slate-700">Expiry Date</label>
                          <p className="text-xs text-slate-500">The announcement will be displayed to readers until this date. Leave blank if the announcement should be displayed indefinitely.</p>
                          <input 
                             type="date"
                             className="ojs-input max-w-sm"
                             value={formData.dateExpire}
                             onChange={(e) => setFormData({...formData, dateExpire: e.target.value})}
                          />
                      </div>

                      {/* Announcement Type */}
                      <div className="space-y-3 pt-2">
                           <fieldset className="border border-slate-300 p-4 rounded-sm">
                               <legend className="px-2 text-sm font-bold text-slate-700">Announcement Type</legend>
                               <label className="flex items-center gap-2">
                                  <input 
                                    type="checkbox" 
                                    checked={formData.type === "News"}
                                    onChange={(e) => setFormData({...formData, type: e.target.checked ? "News" : ""})}
                                    className="w-4 h-4 rounded-full border-slate-300 text-[#007ab2] focus:ring-[#007ab2]"
                                  />
                                  <span className="text-sm text-slate-700">News</span>
                               </label>
                           </fieldset>

                           <fieldset className="border border-slate-300 p-4 rounded-sm">
                               <legend className="px-2 text-sm font-bold text-slate-700">Send Email</legend>
                               <label className="flex items-center gap-2">
                                  <input 
                                    type="checkbox" 
                                    checked={formData.sendEmail}
                                    onChange={(e) => setFormData({...formData, sendEmail: e.target.checked})}
                                    className="w-4 h-4 rounded-sm border-slate-300 text-[#007ab2] focus:ring-[#007ab2]"
                                  />
                                  <span className="text-sm text-slate-700">Send an email about this to all registered users.</span>
                               </label>
                           </fieldset>
                      </div>

                  </div>

                  {/* Footer */}
                  <div className="border-t border-slate-200 p-4 flex justify-end bg-white">
                      <button 
                        onClick={handleCreate}
                        className="ojs-btn ojs-btn-primary px-6"
                      >
                        Save
                      </button>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
}
