"use client";

import { useState, useEffect } from "react";
import { Megaphone, Plus, Trash2, Edit2, Calendar, Globe, X, Bold, Italic as ItalicIcon, Link as LinkIcon, Image as ImageIcon, List, AlignLeft, Search, Eye } from "lucide-react";
import { getAnnouncements, createAnnouncement, updateAnnouncement, deleteAnnouncement } from "@/app/actions/news-actions";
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

// Helper components for consistent OJS styling
function OJSInput({ label, value, onChange, type = "text", help }: { label: string, value: string, onChange: (e: any) => void, type?: string, help?: string }) {
  return (
    <div className="space-y-1">
      <label className="text-[13px] font-bold text-[#333]">{label}</label>
      {help && <p className="text-[12px] text-[#666] mb-1 leading-tight">{help}</p>}
      <div className="ojs-input-wrapper">
         {type === "date" ? <Calendar className="w-4 h-4 text-[#666]" /> : <Globe className="w-4 h-4 text-[#666]" />}
         <input 
            type={type} 
            className="ojs-input"
            value={value}
            onChange={onChange}
         />
      </div>
    </div>
  )
}

function OJSTextArea({ label, value, onChange, help, height = "h-32" }: { label: string, value: string, onChange: (e: any) => void, help?: string, height?: string }) {
   return (
      <div className="space-y-1">
          <label className="text-[13px] font-bold text-[#333]">{label}</label>
          {help && <p className="text-[12px] text-[#666] mb-1 leading-tight">{help}</p>}
          <div className="border border-[#ddd] rounded-sm bg-white">
             {/* Rich Text Toolbar Mockup */}
             <div className="flex items-center gap-0.5 p-1 border-b border-[#eee] bg-[#fcfcfc]">
                <button className="p-1 hover:bg-[#eee] rounded-sm text-[#555]"><Bold className="w-3.5 h-3.5" /></button>
                <button className="p-1 hover:bg-[#eee] rounded-sm text-[#555]"><ItalicIcon className="w-3.5 h-3.5" /></button>
                <div className="w-px h-4 bg-[#ddd] mx-1"></div>
                <button className="p-1 hover:bg-[#eee] rounded-sm text-[#555]"><List className="w-3.5 h-3.5" /></button>
                <button className="p-1 hover:bg-[#eee] rounded-sm text-[#555]"><LinkIcon className="w-3.5 h-3.5" /></button>
                <button className="p-1 hover:bg-[#eee] rounded-sm text-[#555]"><ImageIcon className="w-3.5 h-3.5" /></button>
             </div>
             <textarea 
                className={`w-full p-3 outline-none resize-y text-[13px] text-[#333] ${height}`}
                value={value}
                onChange={onChange}
             />
             <div className="bg-[#fcfcfc] border-t border-[#eee] p-1 flex justify-end">
                <Globe className="w-3 h-3 text-[#999]" />
             </div>
          </div>
      </div>
   )
}

export default function AnnouncementManager({ journalId }: { journalId: string }) {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("English");
  const [mainTab, setMainTab] = useState<"Announcements" | "Types">("Announcements");
  const [searchQuery, setSearchQuery] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  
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

  const handleOpenCreate = () => {
    setEditingId(null);
    setFormData({
      title: "",
      shortDescription: "",
      content: "",
      dateExpire: "",
      isPublic: true,
      sendEmail: false,
      type: "News"
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (ann: Announcement) => {
    setEditingId(ann.id);
    setFormData({
      title: ann.title,
      shortDescription: ann.shortDescription || "",
      content: ann.content,
      dateExpire: ann.dateExpire ? format(new Date(ann.dateExpire), "yyyy-MM-dd") : "",
      isPublic: ann.isPublic,
      sendEmail: false,
      type: ann.type || "News"
    });
    setIsModalOpen(true);
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      if (editingId) {
        await updateAnnouncement(editingId, {
          title: formData.title,
          content: formData.content,
          shortDescription: formData.shortDescription,
          dateExpire: formData.dateExpire ? new Date(formData.dateExpire) : undefined,
          isPublic: formData.isPublic
        });
      } else {
        await createAnnouncement(journalId, {
          title: formData.title,
          content: formData.content,
          shortDescription: formData.shortDescription,
          dateExpire: formData.dateExpire ? new Date(formData.dateExpire) : undefined,
          isPublic: formData.isPublic
        });
      }
      
      if (formData.sendEmail && !editingId) {
          console.log("Triggering email notification...");
      }

      setIsModalOpen(false);
      setEditingId(null);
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
    } catch (err) {
      alert("Error saving announcement");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (ann: Announcement) => {
    if (!confirm(`Delete announcement "${ann.title}"?`)) return;
    await deleteAnnouncement(ann.id);
    setAnnouncements(prev => prev.filter(a => a.id !== ann.id));
  };

  const filteredAnnouncements = announcements.filter(a => 
    a.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) return <div className="p-20 text-center text-slate-400 font-bold uppercase tracking-widest text-xs animate-pulse">Synchronizing Announcements...</div>;

  return (
    <div className="space-y-6 bg-[#f2f5f9] min-h-screen p-6">
      <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Announcements</h2>
      </div>

      <div className="relative">
         {/* Main Tabs */}
      <div className="flex items-end gap-1 mb-0 px-4">
        {[
          { id: "Announcements" as const, label: "Announcements" },
          { id: "Types" as const, label: "Announcement Types" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setMainTab(tab.id)}
            className={`px-6 py-2.5 text-[14px] font-bold transition-all border border-transparent border-b-0 rounded-t-md relative ${
              mainTab === tab.id
                ? "bg-white border-slate-200 text-[#1a2b3c] z-10 -mb-[1px] shadow-sm before:content-[''] before:absolute before:top-0 before:left-0 before:right-0 before:h-[3px] before:bg-[#007ab2] before:rounded-t-md"
                : "text-[#708090] hover:text-[#1a2b3c]"
            }`}
          >
            {tab.label}
          </button>
        ))}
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
                               onClick={handleOpenCreate}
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
                                        <Link 
                                            href={`/announcements#${ann.id}`}
                                            target="_blank"
                                            className="text-[#007ab2] font-bold text-xs bg-white border border-slate-200 px-2.5 py-1 hover:bg-slate-50 hover:border-[#007ab2]"
                                        >
                                            View
                                        </Link>
                                        <button 
                                            onClick={() => handleOpenEdit(ann)}
                                            className="text-[#007ab2] font-bold text-xs bg-white border border-slate-200 px-2.5 py-1 hover:bg-slate-50 hover:border-[#007ab2]"
                                        >
                                            Edit
                                        </button>
                                        <button 
                                            onClick={() => handleDelete(ann)}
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
                  <div className="flex items-center justify-between px-6 py-4 border-b border-[#ddd] bg-[#fcfcfc]">
                      <h2 className="text-[16px] font-bold text-[#333]">Add Announcement</h2>
                      <button onClick={() => setIsModalOpen(false)} className="text-[#666] hover:text-[#333]">
                          <X className="w-5 h-5" />
                      </button>
                  </div>

                  {/* Tabs */}
                  <div className="flex justify-end gap-1 px-6 pt-3 border-b border-[#ddd] bg-white">
                      {['Spanish', 'French', 'Portuguese', 'English'].map(lang => (
                          <button 
                            key={lang}
                            onClick={() => setActiveTab(lang)}
                            className={`px-4 py-2 text-[12px] font-bold transition-all border border-b-0 rounded-t-sm ${activeTab === lang ? 'text-[#333] border-[#ddd] bg-white -mb-[1px] z-10' : 'text-[#007ab2] border-transparent hover:bg-[#f8f8f8]'}`}
                          >
                            {lang}
                          </button>
                      ))}
                  </div>

                  <div className="p-8 overflow-y-auto flex-1 space-y-6 bg-white">
                      
                      <OJSInput 
                        label="Title" 
                        value={formData.title} 
                        onChange={(e) => setFormData({...formData, title: e.target.value})} 
                      />

                      <OJSTextArea 
                        label="Short Description" 
                        help="A brief description to appear along with the announcement title."
                        value={formData.shortDescription}
                        onChange={(e) => setFormData({...formData, shortDescription: e.target.value})}
                        height="h-24"
                      />

                      <OJSTextArea 
                        label="Announcement" 
                        help="The full text of the announcement."
                        value={formData.content}
                        onChange={(e) => setFormData({...formData, content: e.target.value})}
                        height="h-48"
                      />

                      <OJSInput 
                        label="Expiry Date" 
                        help="The announcement will be displayed to readers until this date. Leave blank if the announcement should be displayed indefinitely."
                        type="date"
                        value={formData.dateExpire} 
                        onChange={(e) => setFormData({...formData, dateExpire: e.target.value})} 
                      />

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
                         onClick={handleSave}
                         disabled={loading}
                         className="ojs-btn ojs-btn-primary px-6"
                       >
                         {loading ? "Saving..." : "Save"}
                       </button>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
}
