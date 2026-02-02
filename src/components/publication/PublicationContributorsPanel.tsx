"use client";

import { useState } from "react";
import ContributorModal from "./ContributorModal";
import { updatePublicationContributors } from "@/app/actions/publication-actions";
import { GripVertical, Plus } from "lucide-react";
import { CheckCircle2 } from "lucide-react";

interface Author {
  name: string;
  email: string;
  role: string;
  primary?: boolean;
  affiliation?: string;
  country?: string;
}

export default function PublicationContributorsPanel({ submission, onUpdate }: { 
    submission: {
        id: string;
        authorsJson: any; // eslint-disable-line @typescript-eslint/no-explicit-any
        author: { fullName: string; email: string; affiliation?: string | null };
    }, 
    onUpdate: () => void 
}) {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  
  // Local state for contributors
  const [authors, setAuthors] = useState<Author[]>(() => {
    const authorsJson = submission.authorsJson as Author[] | null;
    if (authorsJson && Array.isArray(authorsJson)) {
        return authorsJson;
    } else if (submission.author) {
        return [{
            name: (submission.author as { fullName: string }).fullName,
            email: (submission.author as { email: string }).email,
            role: "Author",
            primary: true,
            affiliation: (submission.author as { affiliation?: string }).affiliation || "",
        }];
    }
    return [];
  });

  const [modalOpen, setModalOpen] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [isReordering, setIsReordering] = useState(false);

  const moveContributor = async (index: number, direction: 'up' | 'down') => {
    const newAuthors = [...authors];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    
    if (targetIndex < 0 || targetIndex >= newAuthors.length) return;
    
    [newAuthors[index], newAuthors[targetIndex]] = [newAuthors[targetIndex], newAuthors[index]];
    
    await saveContributors(newAuthors);
  };

  const saveContributors = async (newAuthors: Author[]) => {
    setLoading(true);
    try {
        const res = await updatePublicationContributors(submission.id, newAuthors);
        if (res.success) {
            setAuthors(newAuthors);
            setSuccess(true);
            onUpdate();
            setTimeout(() => setSuccess(false), 3000);
        }
    } catch (err) {
        console.error(err);
        alert("Failed to save contributors");
    } finally {
        setLoading(false);
    }
  };

  const handleAddContributor = () => {
    setEditingIndex(null);
    setModalOpen(true);
  };

  const handleEditContributor = (index: number) => {
    setEditingIndex(index);
    setModalOpen(true);
  };

  const handleDeleteContributor = async (index: number) => {
    if (!confirm("Are you sure you want to delete this contributor?")) return;
    const newAuthors = authors.filter((_, i) => i !== index);
    await saveContributors(newAuthors);
  };

  const handleSaveModal = async (author: Author) => {
    let newAuthors = [...authors];
    
    // If setting as primary, unset others
    if (author.primary) {
        newAuthors = newAuthors.map(a => ({ ...a, primary: false }));
    }

    if (editingIndex !== null) {
        newAuthors[editingIndex] = author;
    } else {
        newAuthors.push(author);
    }
    
    setModalOpen(false);
    await saveContributors(newAuthors);
  };

  return (
    <div className="space-y-6">
         <div className="ojs-box">
             <div className="ojs-box-header">
                 <span>Contributors</span>
                 <div className="flex gap-4 items-center">
                     {success && <span className="text-emerald-600 text-[11px] font-bold flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5" /> Saved</span>}
                     <button 
                        onClick={() => setIsReordering(!isReordering)}
                         className={`ojs-btn-link ${isReordering ? 'text-[#007ab2] font-black underline' : ''}`}
                      >
                        {isReordering ? 'Done Reordering' : 'Order'}
                      </button>
                      <button 
                         onClick={handleAddContributor}
                        className="ojs-btn-link flex items-center gap-1"
                     >
                        <Plus className="w-3.5 h-3.5" /> Add Contributor
                     </button>
                 </div>
             </div>

             <div className="overflow-x-auto">
                 <table className="ojs-table">
                    <thead>
                        <tr>
                            <th className="w-[40%]">Name</th>
                            <th>Email</th>
                            <th>Role</th>
                            <th className="text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-[#eee]">
                        {authors.length === 0 ? (
                            <tr>
                                <td colSpan={4} className="p-12 text-center text-[#999] text-[13px] italic">No contributors listed.</td>
                            </tr>
                        ) : (
                            authors.map((author, idx) => (
                                <tr key={idx} className="hover:bg-[#f8f8f8] group">
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-2">
                                           {isReordering ? (
                                              <div className="flex items-center gap-1 mr-2">
                                                 <button 
                                                    onClick={() => moveContributor(idx, 'up')}
                                                    disabled={idx === 0}
                                                    className="p-1 hover:bg-slate-200 rounded disabled:opacity-20"
                                                 >
                                                    <Plus className="w-3 h-3 rotate-45" /> 
                                                 </button>
                                                 <button 
                                                    onClick={() => moveContributor(idx, 'down')}
                                                    disabled={idx === authors.length - 1}
                                                    className="p-1 hover:bg-slate-200 rounded disabled:opacity-20 translate-y-px"
                                                 >
                                                    <Plus className="w-3 h-3 rotate-[225deg]" />
                                                 </button>
                                              </div>
                                           ) : (
                                              <GripVertical className="w-3.5 h-3.5 text-slate-300 group-hover:text-slate-400 cursor-grab active:cursor-grabbing" />
                                           )}
                                           <span className="text-[13px] font-bold text-[#333]">{author.name}</span>
                                           {author.primary && (
                                                <span className="pkpBadge pkpBadge--primary text-[8px] font-black">Primary Contact</span>
                                           )}
                                        </div>
                                        <div className="text-[11px] text-[#777] leading-tight mt-1 ml-5">{author.affiliation || "No affiliation recorded"}</div>
                                    </td>
                                    <td className="px-4 py-3 text-[13px] text-[#555]">{author.email}</td>
                                    <td className="px-4 py-3 text-[13px] text-[#555] uppercase font-black tracking-tighter">{author.role}</td>
                                    <td className="px-4 py-3 text-right">
                                        <div className="flex gap-3 justify-end items-center">
                                            <button 
                                                disabled={loading}
                                                onClick={() => handleEditContributor(idx)}
                                                className="ojs-btn-link"
                                            >
                                                Edit
                                            </button>
                                            <button 
                                                disabled={loading}
                                                onClick={() => handleDeleteContributor(idx)}
                                                className="text-[10px] font-black uppercase text-red-700 hover:underline disabled:opacity-50"
                                            >
                                                Delete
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
         
         <div className="pt-4">
             <p className="text-[11px] text-[#999] font-medium leading-relaxed italic">
                Contributors listed here will be included in the submission metadata. The primary contact is responsible for correspondence during the publication process.
             </p>
         </div>

         <ContributorModal 
            isOpen={modalOpen}
            onClose={() => setModalOpen(false)}
            onSave={handleSaveModal}
            author={editingIndex !== null ? authors[editingIndex] : null}
         />
    </div>
  );
}
