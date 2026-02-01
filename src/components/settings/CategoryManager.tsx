"use client";

import { useState, useEffect } from "react";
import { getCategories, createCategory, updateCategory, deleteCategory, getCategoryEditors } from "@/app/actions/category-actions";
import { Plus, Edit2, Trash2, X, Globe, Bold, Italic as ItalicIcon, Link as LinkIcon, Image as ImageIcon, Search } from "lucide-react";

interface Category {
  id: string;
  name: string;
  path: string;
  parentId: string | null;
  description: string | null;
  image: string | null;
  sortBy: string;
  parent?: { name: string };
  assignedEditors?: { user: { id: string; fullName: string; email: string } }[];
  _count: { submissions: number };
}

interface Editor {
  id: string;
  fullName: string;
  email: string;
  roles: { role: string }[];
}

export default function CategoryManager({ journalId }: { journalId: string }) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [editors, setEditors] = useState<Editor[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    name: "",
    path: "",
    parentId: "",
    description: "",
    image: "",
    sortBy: "TITLE_ASC",
    selectedEditors: [] as string[]
  });

  const loadCategories = async () => {
    setLoading(true);
    try {
      const [categoriesData, editorsData] = await Promise.all([
        getCategories(journalId),
        getCategoryEditors(journalId)
      ]);
      setCategories(categoriesData as any);
      setEditors(editorsData as any);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, [journalId]);

  const openModal = (cat?: Category) => {
    if (cat) {
      setEditId(cat.id);
      const assignedEditorIds = cat.assignedEditors?.map(ae => ae.user.id) || [];
      setFormData({
        name: cat.name,
        path: cat.path,
        parentId: cat.parentId || "",
        description: cat.description || "",
        image: cat.image || "",
        sortBy: cat.sortBy,
        selectedEditors: assignedEditorIds
      });
    } else {
      setEditId(null);
      setFormData({
        name: "",
        path: "",
        parentId: "",
        description: "",
        image: "",
        sortBy: "TITLE_ASC",
        selectedEditors: []
      });
    }
    setIsModalOpen(true);
  };

  const handleSave = async () => {
    try {
      const dataToSave = {
        name: formData.name,
        path: formData.path,
        parentId: formData.parentId || undefined,
        description: formData.description,
        image: formData.image,
        sortBy: formData.sortBy,
        editorIds: formData.selectedEditors
      };
      
      if (editId) {
        await updateCategory(editId, dataToSave);
      } else {
        await createCategory(journalId, dataToSave);
      }
      setIsModalOpen(false);
      loadCategories();
    } catch (err) {
      alert("Error saving category: " + (err as Error).message);
    }
  };

  const handleDelete = async (id: string) => {
    if(!confirm("Are you sure you want to remove this category?")) return;
    try {
      await deleteCategory(id);
      loadCategories();
    } catch (err) {
      alert((err as Error).message);
    }
  };

  const RichTextToolbar = () => (
    <div className="flex items-center gap-1 p-1 border-b border-slate-200 bg-slate-50">
        <button className="p-1 hover:bg-slate-200 rounded"><Bold className="w-3.5 h-3.5 text-slate-600" /></button>
        <button className="p-1 hover:bg-slate-200 rounded"><ItalicIcon className="w-3.5 h-3.5 text-slate-600" /></button>
        <button className="p-1 hover:bg-slate-200 rounded"><sup className="text-xs font-bold text-slate-600">x²</sup></button>
        <div className="w-px h-4 bg-slate-300 mx-1"></div>
        <button className="p-1 hover:bg-slate-200 rounded"><LinkIcon className="w-3.5 h-3.5 text-slate-600" /></button>
        <button className="p-1 hover:bg-slate-200 rounded"><ImageIcon className="w-3.5 h-3.5 text-slate-600" /></button>
    </div>
  );

  return (
    <div className="ojs-box bg-white overflow-hidden min-h-[400px]">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-200">
            <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wide">Categories</h3>
            <div className="flex gap-2">
                 <div className="relative">
                    <input type="text" placeholder="Search" className="ojs-input py-1 px-2 pl-8 text-xs w-48" />
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2" />
                 </div>
                 <button 
                   onClick={() => openModal()}
                   className="text-[#007ab2] text-xs font-bold uppercase hover:underline flex items-center gap-1"
                 >
                    <Plus className="w-3.5 h-3.5" /> Add Category
                 </button>
            </div>
        </div>

        {/* List */}
        <div className="divide-y divide-slate-100">
             {loading && <div className="p-8 text-center text-slate-400 text-xs font-bold uppercase animate-pulse">Loading Categories...</div>}
             
             {!loading && categories.length === 0 && (
                 <div className="p-12 text-center">
                     <p className="text-slate-400 text-sm italic mb-4">No categories have been created yet.</p>
                     <button onClick={() => openModal()} className="ojs-btn ojs-btn-primary">Create Category</button>
                 </div>
             )}

             {categories.map(cat => (
                 <div key={cat.id} className="p-4 px-6 hover:bg-slate-50 flex items-center justify-between group">
                     <div>
                         <div className="font-bold text-sm text-slate-700 flex items-center gap-2">
                             {cat.name}
                             {cat.parent && <span className="text-[10px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded border border-slate-200">Parent: {cat.parent.name}</span>}
                         </div>
                         <div className="text-[11px] text-slate-400 mt-1 font-mono">/{cat.path}</div>
                     </div>
                     <div className="flex items-center gap-4 opacity-0 group-hover:opacity-100 transition-opacity">
                         <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{cat._count.submissions} items</div>
                         <button onClick={() => openModal(cat)} className="text-[#007ab2] hover:text-[#005a8e]"><Edit2 className="w-4 h-4" /></button>
                         <button onClick={() => handleDelete(cat.id)} className="text-[#b91c1c] hover:text-[#991b1b]"><Trash2 className="w-4 h-4" /></button>
                     </div>
                 </div>
             ))}
        </div>

        {/* Modal */}
        {isModalOpen && (
            <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-[1px] z-50 flex items-center justify-center p-4">
                <div className="bg-white w-full max-w-3xl h-[85vh] flex flex-col shadow-2xl rounded-sm">
                    {/* Modal Header */}
                    <div className="flex justify-between items-center px-6 py-4 border-b border-slate-200">
                        <h2 className="text-lg font-bold text-slate-800">{editId ? 'Edit Category' : 'Add Category'}</h2>
                        <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-red-500"><X className="w-5 h-5" /></button>
                    </div>

                    {/* Modal Content */}
                    <div className="flex-1 overflow-y-auto p-8 space-y-8">
                        <div className="space-y-1">
                            <h3 className="text-sm font-bold text-slate-800">Category Details</h3>
                        </div>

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
                            <label className="text-[11px] font-bold text-slate-600">Parent Category</label>
                            <select 
                                className="ojs-input"
                                value={formData.parentId}
                                onChange={e => setFormData({...formData, parentId: e.target.value})}
                            >
                                <option value="">None</option>
                                {categories.filter(c => c.id !== editId).map(c => (
                                    <option key={c.id} value={c.id}>{c.name}</option>
                                ))}
                            </select>
                        </div>

                        <div className="space-y-1">
                            <label className="text-[11px] font-bold text-slate-600">Path <span className="text-red-600">*</span></label>
                            <input 
                                className="ojs-input" 
                                value={formData.path}
                                onChange={e => setFormData({...formData, path: e.target.value})}
                            />
                            <p className="text-[10px] text-slate-400 italic mt-1">
                                The category's URL will be: .../index.php/journal/catalog/category/{formData.path || 'path'}
                            </p>
                        </div>

                        <div className="space-y-1">
                            <label className="text-[11px] font-bold text-slate-600">Description</label>
                            <div className="border border-slate-300 rounded-sm">
                                <RichTextToolbar />
                                <textarea 
                                    className="w-full h-32 p-4 text-sm outline-none resize-y"
                                    value={formData.description}
                                    onChange={e => setFormData({...formData, description: e.target.value})}
                                />
                                <div className="bg-slate-50 border-t border-slate-200 p-1 flex justify-end">
                                    <Globe className="w-3.5 h-3.5 text-slate-400" />
                                </div>
                            </div>
                        </div>

                        <div className="space-y-1">
                            <label className="text-[11px] font-bold text-slate-600">Order of articles</label>
                            <p className="text-[10px] text-slate-400 mb-1">Choose how to order articles in this category.</p>
                            <select 
                                className="ojs-input"
                                value={formData.sortBy}
                                onChange={e => setFormData({...formData, sortBy: e.target.value})}
                            >
                                <option value="TITLE_ASC">Title (A-Z)</option>
                                <option value="TITLE_DESC">Title (Z-A)</option>
                                <option value="DATE_PUBLISHED_DESC">Date Published (Newest first)</option>
                                <option value="DATE_PUBLISHED_ASC">Date Published (Oldest first)</option>
                            </select>
                        </div>

                        <div className="space-y-2">
                             <label className="text-[11px] font-bold text-slate-600">Cover Image</label>
                             <div className="border-2 border-dashed border-slate-300 rounded-sm p-8 flex flex-col items-center justify-center text-slate-400 bg-slate-50 hover:bg-slate-100 transition-colors cursor-pointer">
                                 <p className="text-xs">Drag and drop a file here to begin upload</p>
                                 <button className="mt-4 px-3 py-1 bg-white border border-slate-300 shadow-sm text-xs font-bold text-[#007ab2] hover:bg-slate-50">Upload File</button>
                             </div>
                        </div>

                        {/* Editorial Assignments */}
                        <div className="space-y-2 pt-4 border-t border-slate-100">
                             <h4 className="text-sm font-bold text-slate-800">Editorial Assignments</h4>
                             <p className="text-xs text-slate-500">Select the editorial users who should be assigned automatically to all new submissions to this category.</p>
                             <div className="h-32 overflow-y-auto border border-slate-200 rounded-sm p-2 space-y-1 bg-slate-50">
                                 {editors.length === 0 && (
                                     <p className="text-xs text-slate-400 italic p-2">No editors available</p>
                                 )}
                                 {editors.map(editor => (
                                     <label key={editor.id} className="flex items-center gap-2 hover:bg-slate-100 p-1 rounded cursor-pointer">
                                         <input 
                                             type="checkbox" 
                                             className="rounded border-slate-300 text-[#007ab2] focus:ring-[#007ab2]"
                                             checked={formData.selectedEditors.includes(editor.id)}
                                             onChange={(e) => {
                                                 if (e.target.checked) {
                                                     setFormData({
                                                         ...formData,
                                                         selectedEditors: [...formData.selectedEditors, editor.id]
                                                     });
                                                 } else {
                                                     setFormData({
                                                         ...formData,
                                                         selectedEditors: formData.selectedEditors.filter(id => id !== editor.id)
                                                     });
                                                 }
                                             }}
                                         />
                                         <span className="text-xs text-slate-600">{editor.fullName} ({editor.roles[0]?.role})</span>
                                     </label>
                                 ))}
                             </div>
                        </div>

                    </div>

                    {/* Modal Footer */}
                    <div className="p-4 border-t border-slate-200 flex justify-end gap-2 bg-slate-50">
                        <button onClick={() => setIsModalOpen(false)} className="ojs-btn ojs-btn-secondary">Cancel</button>
                        <button onClick={handleSave} className="ojs-btn ojs-btn-primary px-6">OK</button>
                    </div>
                </div>
            </div>
        )}
    </div>
  );
}
