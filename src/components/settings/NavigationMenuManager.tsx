"use client";

import { useState, useEffect } from "react";
import { 
  getNavigationItems, 
  saveNavigationItem, 
  deleteNavigationItem
} from "@/app/actions/website-actions";
import { Plus, Trash2, Edit2, GripVertical, Loader2, Save, ExternalLink, Lock, ChevronRight, ChevronDown } from "lucide-react";
import { NavItem, getMergedNavigation } from "@/lib/navigation";
import { useCallback } from "react";
import { StaticPage } from "@prisma/client";

export default function NavigationMenuManager({ 
  journalId, 
  staticPages = [], 
  includeSystemItems = true 
}: { 
  journalId?: string; 
  staticPages?: StaticPage[]; 
  includeSystemItems?: boolean;
}) {
  const [items, setItems] = useState<NavItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingItem, setEditingItem] = useState<Partial<NavItem> | null>(null);
  const [saving, setSaving] = useState(false);
  const [expandedParents, setExpandedParents] = useState<Set<string>>(new Set());

  const load = useCallback(async () => {
    setLoading(true);
    const fetchedItems = await getNavigationItems(journalId);
    setItems(getMergedNavigation(fetchedItems, includeSystemItems));
    setLoading(false);
  }, [journalId, includeSystemItems]);

  useEffect(() => {
    load();
  }, [load]);

  const toggleExpand = (id: string) => {
    const next = new Set(expandedParents);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setExpandedParents(next);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem?.label) return;
    
    setSaving(true);
    try {
      await saveNavigationItem(journalId, {
        id: editingItem.id,
        label: editingItem.label,
        url: editingItem.url || undefined,
        pageId: editingItem.pageId || undefined,
        parentId: editingItem.parentId || undefined,
        type: editingItem.type || "PRIMARY",
        order: editingItem.order || 0
      });
      
      await load();
      setEditingItem(null);
    } catch (error) {
      console.error(error);
      alert("Failed to save menu item");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this menu item?")) return;
    
    try {
      await deleteNavigationItem(id);
      await load();
    } catch (error) {
      console.error(error);
      alert("Failed to delete");
    }
  };

  // Flat list of items for parent selection (only top-level or not children of current)
  // System items are allowed as parents.
  const allFlattened = (list: NavItem[]): NavItem[] => {
    let flat: NavItem[] = [];
    list.forEach(i => {
      flat.push(i);
      if (i.children) flat = [...flat, ...allFlattened(i.children)];
    });
    return flat;
  };

  const potentialParents = allFlattened(items).filter(i => {
    // Cannot be parent of itself
    if (editingItem?.id && i.id === editingItem.id) return false;
    // System items can be parents, but they cannot HAVE parents (they must stay top-level)
    return true;
  });

  if (loading) return <div className="p-8 text-center"><Loader2 className="w-5 h-5 animate-spin mx-auto text-[#007ab2]" /></div>;

  const renderItem = (item: NavItem, depth = 0) => {
    const hasChildren = item.children && item.children.length > 0;
    const isExpanded = expandedParents.has(item.id);

    return (
      <div key={item.id}>
        <div 
          className={`p-4 flex items-center justify-between group transition-colors ${
            item.isSystem ? 'bg-slate-50/50' : 'hover:bg-slate-50'
          } ${depth > 0 ? 'border-l-4 border-l-slate-100 bg-slate-50/20' : ''}`}
          style={{ paddingLeft: `${depth * 24 + 16}px` }}
        >
          <div className="flex items-center gap-4">
            {!item.isSystem ? (
              <GripVertical className="w-4 h-4 text-slate-300 cursor-move" />
            ) : (
              <div className="w-4" /> 
            )}
            
            <div className="flex items-center gap-2">
              {hasChildren ? (
                <button onClick={() => toggleExpand(item.id)} className="text-slate-400">
                  {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                </button>
              ) : (
                <div className="w-4" />
              )}
              
              <div className="flex flex-col">
                <div className="flex items-center gap-2">
                  <span className={`text-xs font-black uppercase tracking-tight ${item.isSystem ? 'text-slate-500' : 'text-slate-800'}`}>
                    {item.label}
                  </span>
                  {item.isSystem && (
                    <span className="text-[8px] bg-white border border-slate-200 text-slate-400 px-1.5 py-0.5 rounded-full font-black flex items-center gap-1 uppercase">
                      <Lock className="w-2 h-2" /> System
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-[10px] font-bold text-slate-400 flex items-center gap-1">
                    <ExternalLink className="w-2.5 h-2.5" /> {item.url}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
            {!item.isSystem ? (
               <div className="flex items-center gap-1.5">
                 <button 
                   onClick={() => setEditingItem({ type: item.type, parentId: item.id, label: '', url: '' })}
                   className="text-[9px] font-black text-[#007ab2] uppercase flex items-center gap-1 bg-white border border-[#007ab2]/20 px-2 py-1.5 hover:bg-[#007ab2] hover:text-white transition-colors rounded-sm shadow-sm"
                   title="Add Sub-Item"
                 >
                   <Plus className="w-2.5 h-2.5" />
                 </button>
                 <button 
                   onClick={() => setEditingItem(item)}
                   className="p-1.5 text-slate-400 hover:text-[#007ab2] bg-white border border-slate-200 rounded-sm shadow-sm"
                   title="Edit Item"
                 >
                   <Edit2 className="w-3.5 h-3.5" />
                 </button>
                 <button 
                   onClick={() => handleDelete(item.id)}
                   className="p-1.5 text-slate-400 hover:text-red-500 bg-white border border-slate-200 rounded-sm shadow-sm"
                   title="Delete Item"
                 >
                   <Trash2 className="w-3.5 h-3.5" />
                 </button>
               </div>
            ) : (
              <button 
                onClick={() => setEditingItem({ type: 'PRIMARY', parentId: item.id, label: '', url: '' })}
                className="text-[9px] font-black text-[#007ab2] uppercase flex items-center gap-1 bg-white border border-[#007ab2]/20 px-2 py-1 hover:bg-[#007ab2] hover:text-white transition-colors"
              >
                <Plus className="w-2.5 h-2.5" /> Add Sub-Item
              </button>
            )}
          </div>
        </div>
        {hasChildren && isExpanded && (
          <div className="divide-y divide-slate-100/50">
            {item.children!.map(child => renderItem(child, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-slate-50 p-4 border border-slate-200">
        <div>
          <h3 className="text-xs font-black text-slate-700 uppercase tracking-widest">Navigation Menus</h3>
          <p className="text-[10px] text-slate-500 font-bold uppercase mt-1">Manage primary and footer navigation items</p>
        </div>
        <button 
          onClick={() => setEditingItem({ type: 'PRIMARY', order: items.length, label: '', url: '' })}
          className="ojs-btn ojs-btn-primary flex items-center gap-2 text-[10px]"
        >
          <Plus className="w-3.5 h-3.5" /> Add Menu Item
        </button>
      </div>

      {editingItem && (
        <div className="fixed inset-0 bg-[#1a2b3c]/80 flex items-center justify-center z-50 p-4">
          <div className="bg-white w-full max-w-md shadow-2xl border border-slate-200">
            <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex justify-between items-center">
               <h4 className="text-[11px] font-black text-slate-800 uppercase tracking-widest">
                 {editingItem.id ? "Edit Menu Item" : "New Menu Item"}
               </h4>
               <button onClick={() => setEditingItem(null)} className="text-slate-400 hover:text-slate-600 font-bold">×</button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4">
               <div className="space-y-1.5">
                 <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Display Label</label>
                 <input 
                   type="text" 
                   value={editingItem.label} 
                   onChange={e => setEditingItem({...editingItem, label: e.target.value})}
                   className="ojs-input font-bold"
                   placeholder="e.g. Policies"
                   required
                 />
               </div>

               <div className="space-y-4 pt-2">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Link to Static Page</label>
                    <select 
                      value={editingItem.pageId || ''} 
                      onChange={e => {
                        const pid = e.target.value;
                        const page = staticPages.find(p => p.id === pid);
                        setEditingItem({
                          ...editingItem, 
                          pageId: pid || undefined,
                          url: pid ? `/${page?.path}` : editingItem.url
                        });
                      }}
                      className="ojs-input font-bold"
                    >
                      <option value="">Custom URL...</option>
                      {staticPages.map(p => (
                        <option key={p.id} value={p.id}>{p.title} (/{p.path})</option>
                      ))}
                    </select>
                  </div>

                  {!editingItem.pageId && (
                    <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Custom Path or URL</label>
                        <input 
                          type="text" 
                          value={editingItem.url || ''} 
                          onChange={e => setEditingItem({...editingItem, url: e.target.value})}
                          className="ojs-input font-mono"
                          placeholder="/ethics or https://..."
                        />
                    </div>
                  )}
               </div>

               <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Parent Item (Optional)</label>
                  <select 
                    value={editingItem.parentId || ''}
                    onChange={e => setEditingItem({...editingItem, parentId: e.target.value || null})}
                    className="ojs-input font-bold"
                  >
                    <option value="">None (Top Level)</option>
                    {potentialParents.map(p => (
                      <option key={p.id} value={p.id}>
                        {p.label} {p.isSystem ? '(System)' : ''}
                      </option>
                    ))}
                  </select>
               </div>

               <div className="grid grid-cols-2 gap-4">
                 <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Menu Type</label>
                    <select 
                      value={editingItem.type}
                      disabled={!!editingItem.parentId}
                      onChange={e => setEditingItem({...editingItem, type: e.target.value as NavItem['type']})}
                      className="ojs-input font-bold disabled:bg-slate-50"
                    >
                      <option value="PRIMARY">Main Navigation</option>
                      <option value="FOOTER">Footer Links</option>
                    </select>
                 </div>
                 <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Display Order</label>
                    <input 
                      type="number" 
                      value={editingItem.order} 
                      onChange={e => setEditingItem({...editingItem, order: parseInt(e.target.value)})}
                      className="ojs-input font-bold"
                    />
                 </div>
               </div>

               <div className="pt-4 flex gap-3">
                 <button type="button" onClick={() => setEditingItem(null)} className="flex-1 ojs-btn ojs-btn-secondary px-4 py-2">
                   Cancel
                 </button>
                 <button type="submit" disabled={saving} className="flex-3 ojs-btn ojs-btn-primary px-4 py-2 flex items-center justify-center gap-2">
                   {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                   Save Changes
                 </button>
               </div>
            </form>
          </div>
        </div>
      )}

      <div className="divide-y divide-slate-100 border border-slate-200">
        {["PRIMARY", "FOOTER"].map(menuType => (
          <div key={menuType}>
             <div className="bg-slate-50/50 px-4 py-2 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] border-y border-slate-100 italic first:border-t-0">
               {menuType} MENU
             </div>
             <div className="divide-y divide-slate-100">
               {items.filter(i => i.type === menuType).length === 0 ? (
                 <div className="p-10 text-center text-[11px] font-bold text-slate-400 uppercase tracking-widest italic opacity-50">
                    No items configured.
                 </div>
               ) : (
                 items.filter(i => i.type === menuType).map(item => renderItem(item))
               )}
             </div>
          </div>
        ))}
      </div>
    </div>
  );
}
