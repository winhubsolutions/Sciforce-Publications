"use client";

import { useState } from "react";
import { FileText, Trash2, Plus, GripVertical, AlertCircle } from "lucide-react";
import GalleyModal from "./GalleyModal";
import { deleteSubmissionFile, reorderSubmissionFiles } from "@/app/actions/upload-actions";

interface SubmissionFile {
  id: string;
  path: string;
  fileStage: string;
  originalName?: string;
  mimeType?: string;
  order?: number;
}

export default function PublicationGalleysPanel({ submission, onUpdate }: { submission: { id: string; files: SubmissionFile[] }, onUpdate: () => void }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [loadingFileId, setLoadingFileId] = useState<string | null>(null);
  const [isReordering, setIsReordering] = useState(false);

  // Filter for 'GALLEY' stage files and sort by order
  const galleys = [...(submission.files?.filter((f) => f.fileStage === "GALLEY") || [])]
    .sort((a, b) => (a.order || 0) - (b.order || 0));

  const handleDelete = async (fileId: string) => {
    if (!confirm("Are you sure you want to delete this galley? This will permanently remove the file.")) return;
    
    setLoadingFileId(fileId);
    try {
        const res = await deleteSubmissionFile(fileId, submission.id);
        if (res.success) {
            onUpdate();
        }
    } catch (err) {
        console.error(err);
        alert("Failed to delete galley.");
    } finally {
        setLoadingFileId(null);
    }
  };

  const moveGalley = async (index: number, direction: 'up' | 'down') => {
    const newGalleys = [...galleys];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    
    if (targetIndex < 0 || targetIndex >= newGalleys.length) return;
    
    [newGalleys[index], newGalleys[targetIndex]] = [newGalleys[targetIndex], newGalleys[index]];
    
    try {
        const res = await reorderSubmissionFiles(submission.id, newGalleys.map(g => g.id));
        if (res.success) {
            onUpdate();
        }
    } catch (err) {
        console.error(err);
        alert("Failed to reorder galleys.");
    }
  };

  return (
    <div className="space-y-6">
         <div className="ojs-box">
             <div className="ojs-box-header">
                 <span>Galleys</span>
                 <div className="flex gap-4">
                     <button 
                        onClick={() => setIsReordering(!isReordering)}
                        className={`ojs-btn-link ${isReordering ? 'text-[#007ab2] font-black underline' : ''}`}
                      >
                        {isReordering ? 'Done Reordering' : 'Order'}
                      </button>
                     <button 
                        onClick={() => setModalOpen(true)}
                        className="ojs-btn-link flex items-center gap-1"
                     >
                        <Plus className="w-3.5 h-3.5" /> Add Galley
                     </button>
                 </div>
             </div>

             <div className="overflow-x-auto">
                 <table className="ojs-table">
                    <thead>
                        <tr>
                            <th className="w-[60%]">Label</th>
                            <th>Language</th>
                            <th className="text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-[#eee]">
                        {galleys.length === 0 ? (
                            <tr>
                                <td colSpan={3} className="p-12 text-center text-[#999] text-[13px] italic">
                                    <div className="flex flex-col items-center gap-2">
                                        <AlertCircle className="w-8 h-8 text-slate-200" />
                                        <span>No galleys have been created for this publication yet.</span>
                                    </div>
                                </td>
                            </tr>
                        ) : (
                            galleys.map((file, idx) => (
                                <tr key={file.id} className="hover:bg-[#f8f8f8] group">
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-3">
                                           {isReordering ? (
                                              <div className="flex items-center gap-1 mr-2">
                                                 <button 
                                                    onClick={() => moveGalley(idx, 'up')}
                                                    disabled={idx === 0}
                                                    className="p-1 hover:bg-slate-200 rounded disabled:opacity-20"
                                                 >
                                                    <Plus className="w-3 h-3 rotate-45" /> 
                                                 </button>
                                                 <button 
                                                    onClick={() => moveGalley(idx, 'down')}
                                                    disabled={idx === galleys.length - 1}
                                                    className="p-1 hover:bg-slate-200 rounded disabled:opacity-20 translate-y-px"
                                                 >
                                                    <Plus className="w-3 h-3 rotate-[225deg]" />
                                                 </button>
                                              </div>
                                           ) : (
                                              <GripVertical className="w-3.5 h-3.5 text-slate-300 group-hover:text-slate-400 cursor-grab active:cursor-grabbing" />
                                           )}
                                           <FileText className="w-4 h-4 text-[#007ab2]" />
                                           <span 
                                              className="text-[13px] font-bold text-[#007ab2] cursor-pointer hover:underline"
                                              onClick={() => window.open(file.path, '_blank')}
                                            >
                                              {file.originalName || "PDF"}
                                           </span>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 text-[13px] text-[#555] font-medium italic">English</td>
                                    <td className="px-4 py-3 text-right">
                                        <div className="flex gap-4 justify-end items-center opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button 
                                                className="ojs-btn-link text-[11px] uppercase font-bold"
                                                onClick={() => window.open(file.path, '_blank')}
                                            >
                                                Preview
                                            </button>
                                            <button 
                                                disabled={!!loadingFileId}
                                                onClick={() => handleDelete(file.id)}
                                                className="text-red-700 hover:text-red-800 disabled:opacity-50"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                 </table>
             </div>
         </div>
         
         <div className="pt-4 p-4 bg-blue-50/50 rounded-lg border border-blue-100">
             <div className="flex gap-3">
                <AlertCircle className="w-4 h-4 text-blue-500 mt-0.5" />
                <p className="text-[11px] text-blue-700/80 font-medium leading-relaxed italic">
                    Publishing galleys allows readers to download or view the article in specific formats (e.g. PDF, HTML, XML). Each galley must be associated with a production file.
                </p>
             </div>
         </div>

         <GalleyModal 
            isOpen={modalOpen}
            onClose={() => setModalOpen(false)}
            submissionId={submission.id}
            onSuccess={onUpdate}
         />
    </div>
  );
}
