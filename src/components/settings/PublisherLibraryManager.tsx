"use client";

import { useState, useEffect } from "react";
import { getLibraryFiles, createLibraryFile, deleteLibraryFile } from "@/app/actions/library-actions";
import { uploadLibraryFile } from "@/app/actions/upload-actions";
import { Plus, X, Globe, FileText, Trash2, Download, UploadCloud } from "lucide-react";

interface LibraryFile {
  id: string;
  name: string;
  type: string;
  description: string | null;
  fileUrl: string;
  publicAccess: boolean;
  createdAt: Date;
}

const LIBRARY_TYPES = ["Marketing", "Permissions", "Reports", "Other"];

export default function PublisherLibraryManager({ journalId }: { journalId: string }) {
  const [files, setFiles] = useState<LibraryFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    type: "Marketing",
    description: "",
    fileUrl: "",
    publicAccess: false
  });

  const loadFiles = async () => {
    setLoading(true);
    try {
      const data = await getLibraryFiles(journalId);
      setFiles(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFiles();
  }, [journalId]);

  const handleSave = async () => {
    if (!formData.name || !formData.type || !selectedFile) {
        alert("Please fill in all required fields and select a file.");
        return;
    }

    setUploading(true);
    try {
      // 1. Upload File
      const uploadData = new FormData();
      uploadData.append("file", selectedFile);
      uploadData.append("journalId", journalId);
      
      const { path } = await uploadLibraryFile(uploadData);

      // 2. Create DB Record
      await createLibraryFile(journalId, {
          ...formData,
          fileUrl: path
      });

      setIsModalOpen(false);
      setFormData({ name: "", type: "Marketing", description: "", fileUrl: "", publicAccess: false });
      setSelectedFile(null);
      loadFiles();
    } catch (err) {
      console.error(err);
      alert("Error saving file: " + (err as Error).message);
    } finally {
        setUploading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if(!confirm("Are you sure you want to delete this file?")) return;
    setLoading(true);
    try {
      await deleteLibraryFile(id);
      loadFiles();
    } catch(e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
       <div className="flex justify-between items-center">
          <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wide">Publisher Library</h3>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="ojs-btn ojs-btn-primary text-xs px-3 py-1.5 flex items-center gap-1"
          >
             <Plus className="w-3.5 h-3.5" /> Add a file
          </button>
       </div>

       {loading ? (
           <div className="text-center p-8 text-slate-400 italic">Loading library files...</div>
       ) : (
           <div className="ojs-box bg-white border border-slate-200">
               {LIBRARY_TYPES.map(type => {
                   const typeFiles = files.filter(f => f.type === type);
                   return (
                       <div key={type} className="border-b border-slate-100 last:border-0">
                           <div className="bg-slate-50 px-4 py-2 text-xs font-bold text-slate-700 uppercase tracking-wide">
                               {type}
                           </div>
                           <div>
                               {typeFiles.length === 0 ? (
                                   <div className="p-4 text-center text-slate-300 text-[10px] uppercase font-bold italic">No Items</div>
                               ) : (
                                   typeFiles.map(file => (
                                       <div key={file.id} className="p-3 pl-6 flex items-center justify-between hover:bg-slate-50 border-b border-slate-50 last:border-0 group">
                                           <div className="flex items-center gap-3">
                                               <FileText className="w-4 h-4 text-slate-400" />
                                               <div>
                                                   <div className="text-sm font-bold text-slate-700">{file.name}</div>
                                                   {file.publicAccess && (
                                                       <div className="text-[9px] text-green-600 bg-green-50 px-1 inline-block rounded border border-green-100 uppercase tracking-wider font-bold mt-1">Public Access</div>
                                                   )}
                                               </div>
                                           </div>
                                           <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                               <button className="p-1 hover:bg-slate-200 rounded text-[#007ab2]" title="Download Stub"><Download className="w-3.5 h-3.5" /></button>
                                               <button onClick={() => handleDelete(file.id)} className="p-1 hover:bg-red-50 rounded text-red-600" title="Delete"><Trash2 className="w-3.5 h-3.5" /></button>
                                           </div>
                                       </div>
                                   ))
                               )}
                           </div>
                       </div>
                   )
               })}
           </div>
       )}

       {isModalOpen && (
           <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-[1px] z-50 flex items-center justify-center p-4">
               <div className="bg-white w-full max-w-2xl shadow-2xl rounded-sm animation-in slide-in-from-bottom-2 duration-200">
                    <div className="flex justify-between items-center px-6 py-4 border-b border-slate-200">
                        <h2 className="text-lg font-bold text-slate-800">Add a file</h2>
                        <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-red-500"><X className="w-5 h-5" /></button>
                    </div>

                    <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
                        <div className="space-y-1">
                            <label className="text-[11px] font-bold text-slate-600">Name <span className="text-red-600">*</span></label>
                            <div className="relative">
                                <input 
                                    className="ojs-input pl-8" 
                                    value={formData.name}
                                    onChange={e => setFormData({...formData, name: e.target.value})}
                                />
                                <Globe className="w-3.5 h-3.5 text-pink-600 absolute left-2.5 top-3" />
                            </div>
                        </div>

                        <div className="space-y-1">
                            <label className="text-[11px] font-bold text-slate-600">Type <span className="text-red-600">*</span></label>
                            <select 
                                className="ojs-input"
                                value={formData.type}
                                onChange={e => setFormData({...formData, type: e.target.value})}
                            >
                                <option>Choose One</option>
                                {LIBRARY_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                            </select>
                        </div>

                        <div className="space-y-1">
                            <label className="text-[11px] font-bold text-slate-600">Description <span className="text-red-600">*</span></label>
                            <div className="relative">
                                <textarea 
                                    className="ojs-input h-32"
                                    value={formData.description}
                                    onChange={e => setFormData({...formData, description: e.target.value})}
                                />
                                <Globe className="w-3.5 h-3.5 text-pink-600 absolute right-2 top-2" />
                            </div>
                        </div>

                         <div className="space-y-2">
                             <label className="text-[11px] font-bold text-slate-600">File <span className="text-red-600">*</span></label>
                             <div className="border-2 border-dashed border-slate-300 rounded-sm p-6 flex flex-col items-center justify-center text-slate-400 bg-slate-50 hover:bg-slate-100 transition-colors relative">
                                 {selectedFile ? (
                                     <div className="flex items-center gap-3">
                                         <FileText className="w-8 h-8 text-[#007ab2]" />
                                         <div className="text-left">
                                             <div className="text-sm font-bold text-slate-700">{selectedFile.name}</div>
                                             <div className="text-xs text-slate-500">{(selectedFile.size / 1024 / 1024).toFixed(2)} MB</div>
                                         </div>
                                         <button onClick={() => setSelectedFile(null)} className="ml-4 text-red-500 hover:underline text-xs">Remove</button>
                                     </div>
                                 ) : (
                                     <>
                                        <UploadCloud className="w-8 h-8 text-slate-300 mb-2" />
                                        <p className="text-xs">Drag and drop a file here to begin upload</p>
                                        <label className="mt-4 px-3 py-1 bg-white border border-slate-300 shadow-sm text-xs font-bold text-[#007ab2] hover:bg-slate-50 cursor-pointer">
                                            Upload File
                                            <input 
                                                type="file" 
                                                className="hidden" 
                                                onChange={(e) => {
                                                    if(e.target.files && e.target.files[0]) setSelectedFile(e.target.files[0]);
                                                }} 
                                            />
                                        </label>
                                     </>
                                 )}
                             </div>
                        </div>

                        <div className="space-y-2">
                             <label className="flex items-center gap-2 cursor-pointer">
                                 <input 
                                    type="checkbox" 
                                    className="rounded border-slate-300 text-[#007ab2] focus:ring-[#007ab2]"
                                    checked={formData.publicAccess}
                                    onChange={e => setFormData({...formData, publicAccess: e.target.checked})}
                                 />
                                 <span className="text-xs font-bold text-slate-700">Public Access</span>
                             </label>
                             {formData.publicAccess && (
                                 <p className="text-[10px] text-slate-500 italic ml-6">
                                     This library file can be accessible for download at: .../libraryFiles/downloadPublic/id
                                 </p>
                             )}
                        </div>

                        <div className="bg-[#eef6f9] border-l-4 border-[#007ab2] p-3 text-xs text-slate-700 italic">
                            Required fields are marked with an asterisk: <span className="text-red-600">*</span>
                        </div>
                    </div>

                    <div className="p-4 border-t border-slate-200 flex justify-end gap-2 bg-slate-50">
                        <button onClick={() => setIsModalOpen(false)} className="ojs-btn ojs-btn-secondary">Cancel</button>
                        <button onClick={handleSave} disabled={uploading} className="ojs-btn ojs-btn-primary px-6">
                            {uploading ? 'Uploading...' : 'OK'}
                        </button>
                    </div>
               </div>
           </div>
       )}
    </div>
  );
}
