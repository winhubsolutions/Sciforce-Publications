"use client";

import { useState, useEffect } from "react";
import { X, FileText, UploadCloud, Trash2 } from "lucide-react";
import { uploadLibraryFile } from "@/app/actions/upload-actions";
import { getLibraryFiles, createLibraryFile, deleteLibraryFile } from "@/app/actions/library-actions";

interface LibraryFile {
  id: string;
  name: string;
  type: string;
  description: string | null;
  fileUrl: string;
  publicAccess: boolean;
  createdAt: Date;
}

interface LibraryModalProps {
  isOpen: boolean;
  onClose: () => void;
  journalId: string;
}

const CATEGORIES = ["Marketing", "Permissions", "Reports", "Other"];

export default function LibraryModal({ isOpen, onClose, journalId }: LibraryModalProps) {
  const [view, setView] = useState<"categories" | "add_file">("categories");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [files, setFiles] = useState<LibraryFile[]>([]);
  const [formData, setFormData] = useState({
    name: "",
    type: "Marketing",
    description: "",
    publicAccess: false
  });

  useEffect(() => {
    if (isOpen && view === "categories") {
      loadFiles();
    }
  }, [isOpen, view, journalId]);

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

      // Reset and reload
      setView("categories");
      setFormData({ name: "", type: "Marketing", description: "", publicAccess: false });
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
    if (!confirm("Are you sure you want to delete this file?")) return;
    setLoading(true);
    try {
      await deleteLibraryFile(id);
      loadFiles();
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white w-full max-w-3xl shadow-2xl animate-in fade-in zoom-in duration-200 overflow-hidden rounded-sm">
        {/* Header */}
        <div className="bg-white px-6 py-4 flex justify-between items-center border-b border-[#ddd]">
          <h2 className="text-[18px] font-normal text-[#101c2a]">
            {view === "categories" ? "Submission Library" : "Add a file"}
          </h2>
          <div className="flex items-center gap-4">
             <button className="flex items-center gap-1 text-[12px] font-bold text-[#007ab2] hover:underline">
                <div className="w-4 h-4 bg-[#5eb85e] rounded-full flex items-center justify-center text-white text-[10px] font-black">i</div>
                Help
             </button>
             <button onClick={onClose} className="text-[#666] hover:text-[#101c2a] transition-colors">
                <X className="w-6 h-6" />
             </button>
          </div>
        </div>

        {view === "categories" ? (
          <div className="p-8">
            <div className="flex justify-end gap-2 mb-8">
               <button 
                  onClick={() => setView("add_file")}
                  className="px-4 py-1.5 bg-white border border-[#ddd] text-[13px] font-bold text-[#007ab2] hover:bg-[#f8f8f8] transition-colors rounded-sm"
               >
                  Add a file
               </button>
               <button className="px-4 py-1.5 bg-white border border-[#ddd] text-[13px] font-bold text-[#007ab2] hover:bg-[#f8f8f8] transition-colors rounded-sm">
                  View Document Library
               </button>
            </div>

            {loading ? (
              <div className="text-center p-8 text-slate-400 italic">Loading library files...</div>
            ) : (
              <div className="space-y-10">
                 {CATEGORIES.map(cat => {
                    const categoryFiles = files.filter(f => f.type === cat);
                    return (
                      <div key={cat} className="space-y-4">
                         <h3 className="text-[14px] font-bold text-[#333]">{cat}</h3>
                         <div className="pl-10">
                            {categoryFiles.length === 0 ? (
                              <div className="text-[13px] text-[#999] italic">No Items</div>
                            ) : (
                              <div className="space-y-2">
                                {categoryFiles.map(file => (
                                  <div key={file.id} className="flex items-center justify-between p-2 hover:bg-slate-50 rounded group">
                                    <div className="flex items-center gap-2">
                                      <FileText className="w-4 h-4 text-slate-400" />
                                      <span className="text-[13px] text-[#333]">{file.name}</span>
                                    </div>
                                    <button 
                                      onClick={() => handleDelete(file.id)}
                                      className="opacity-0 group-hover:opacity-100 p-1 hover:bg-red-50 rounded text-red-600"
                                      title="Delete"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                ))}
                              </div>
                            )}
                         </div>
                      </div>
                    );
                 })}
              </div>
            )}
          </div>
        ) : (
          <div className="p-8 space-y-8">
             <div className="space-y-1">
                <label className="text-[14px] font-bold text-[#333]">Name <span className="text-[#ca0c86]">*</span></label>
                <input 
                   type="text" 
                   className="w-full px-3 py-2 border border-[#ddd] text-[13px] focus:outline-none"
                   value={formData.name}
                   onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
             </div>

             <div className="space-y-1">
                <label className="text-[14px] font-bold text-[#333]">Type <span className="text-[#ca0c86]">*</span></label>
                <select 
                   className="w-full px-3 py-2 border border-[#ddd] text-[13px] focus:outline-none"
                   value={formData.type}
                   onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                >
                   <option>Choose One</option>
                   {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                </select>
             </div>

             <div className="space-y-1">
                <label className="text-[14px] font-bold text-[#333]">Description <span className="text-[#ca0c86]">*</span></label>
                <textarea 
                   rows={4} 
                   className="w-full px-3 py-2 border border-[#ddd] text-[13px] focus:outline-none"
                   value={formData.description}
                   onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
             </div>

             <div className="space-y-1">
                <label className="text-[14px] font-bold text-[#333]">File <span className="text-[#ca0c86]">*</span></label>
                <div className="border-2 border-dashed border-[#ddd] p-8 flex flex-col items-center gap-4 bg-[#fcfcfc]">
                   {selectedFile ? (
                      <div className="flex items-center gap-3 w-full justify-center">
                         <FileText className="w-8 h-8 text-[#007ab2]" />
                         <div className="text-left">
                            <div className="text-sm font-bold text-slate-700">{selectedFile.name}</div>
                            <div className="text-xs text-slate-500">{(selectedFile.size / 1024 / 1024).toFixed(2)} MB</div>
                         </div>
                         <button 
                            onClick={() => setSelectedFile(null)} 
                            className="ml-4 text-red-500 hover:underline text-xs font-bold"
                         >
                            Remove
                         </button>
                      </div>
                   ) : (
                      <>
                         <UploadCloud className="w-8 h-8 text-slate-400 mb-2" />
                         <span className="text-[13px] text-[#666]">Drag and drop a file here to begin upload</span>
                         <label className="px-4 py-1.5 bg-white border border-[#ddd] text-[13px] font-bold text-[#007ab2] hover:bg-[#f8f8f8] transition-colors rounded-sm cursor-pointer">
                            Upload File
                            <input 
                               type="file" 
                               className="hidden" 
                               onChange={(e) => {
                                  if (e.target.files && e.target.files[0]) {
                                     setSelectedFile(e.target.files[0]);
                                  }
                               }}
                            />
                         </label>
                      </>
                   )}
                </div>
             </div>

             <div className="bg-[#f1f1f1] border-l-4 border-[#007ab2] p-4 text-[13px] italic text-[#555]">
                Required fields are marked with an asterisk: *
             </div>

             <div className="flex justify-end gap-4 mt-8 pt-4 border-t border-[#eee]">
                <button 
                   onClick={handleSave}
                   disabled={uploading}
                   className="px-6 py-2 bg-[#101c2a] text-white text-[13px] font-bold hover:bg-[#1a2d42] transition-colors rounded-sm uppercase disabled:opacity-50 disabled:cursor-not-allowed"
                >
                   {uploading ? 'Uploading...' : 'OK'}
                </button>
                <button 
                   onClick={() => {
                     setView("categories");
                     setSelectedFile(null);
                     setFormData({ name: "", type: "Marketing", description: "", publicAccess: false });
                   }}
                   className="px-6 py-2 text-[13px] font-bold text-[#ca0c86] hover:underline uppercase"
                >
                   Cancel
                </button>
             </div>
          </div>
        )}
      </div>
    </div>
  );
}
