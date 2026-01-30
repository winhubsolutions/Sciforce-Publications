"use client";

import { useState } from "react";
import { getAllJournals, createJournal, deleteJournal } from "@/app/actions/site-admin-actions";
import { Plus, Trash2, ExternalLink, Users, FileText, BookOpen, Settings } from "lucide-react";
import Link from "next/link";

interface JournalManagerProps {
  initialJournals: any[];
}

export default function JournalManager({ initialJournals }: JournalManagerProps) {
  const [journals, setJournals] = useState<any[]>(initialJournals);
  const [loading, setLoading] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    subdomain: '',
    description: '',
    issn: '',
    publisher: ''
  });

  async function loadJournals() {
    try {
      setLoading(true);
      const data = await getAllJournals();
      setJournals(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createJournal(formData);
      setShowCreateModal(false);
      setFormData({ name: '', subdomain: '', description: '', issn: '', publisher: '' });
      loadJournals();
    } catch (e) {
      alert("Failed to create journal: " + (e as Error).message);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete journal "${name}"? This action cannot be undone.`)) return;
    try {
      await deleteJournal(id);
      loadJournals();
    } catch (e) {
      alert("Failed to delete journal: " + (e as Error).message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Hosted Journals</h2>
          <p className="text-xs text-slate-500 mt-1">Manage all journals on this OJS installation</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="ojs-btn ojs-btn-primary flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Create Journal
        </button>
      </div>

      <div className="ojs-box bg-white overflow-hidden border border-slate-200">
        <table className="w-full text-left text-xs font-medium text-slate-700">
          <thead className="bg-slate-50 border-b border-slate-200 text-[10px] uppercase font-black text-slate-500">
            <tr>
              <th className="px-6 py-3">Journal</th>
              <th className="px-6 py-3">Subdomain</th>
              <th className="px-6 py-3 text-center">Submissions</th>
              <th className="px-6 py-3 text-center">Issues</th>
              <th className="px-6 py-3 text-center">Users</th>
              <th className="px-6 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {journals.map(journal => (
              <tr key={journal.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-6 py-4">
                  <div>
                    <p className="font-bold text-slate-800">{journal.name}</p>
                    {journal.description && (
                      <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">{journal.description}</p>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4">
                  <code className="text-xs bg-slate-100 px-2 py-1 rounded font-mono">
                    {journal.subdomain}.example.com
                  </code>
                </td>
                <td className="px-6 py-4 text-center">
                  <span className="inline-flex items-center gap-1 text-slate-600">
                    <FileText className="w-3 h-3" />
                    {journal._count.submissions}
                  </span>
                </td>
                <td className="px-6 py-4 text-center">
                  <span className="inline-flex items-center gap-1 text-slate-600">
                    <BookOpen className="w-3 h-3" />
                    {journal._count.issues}
                  </span>
                </td>
                <td className="px-6 py-4 text-center">
                  <span className="inline-flex items-center gap-1 text-slate-600">
                    <Users className="w-3 h-3" />
                    {journal._count.roles}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center justify-end gap-2">
                    <Link
                      href={`/${journal.subdomain}/dashboard/editor`}
                      className="p-2 hover:bg-slate-100 rounded transition-colors text-[#007ab2]"
                      title="Manage Journal"
                    >
                      <Settings className="w-4 h-4" />
                    </Link>
                    <a
                      href={`http://${journal.subdomain}.localhost:3000`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 hover:bg-slate-100 rounded transition-colors text-slate-600"
                      title="View Site"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                    <button
                      onClick={() => handleDelete(journal.id, journal.name)}
                      className="p-2 hover:bg-red-50 rounded transition-colors text-red-600"
                      title="Delete Journal"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {journals.length === 0 && !loading && (
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center text-slate-400 italic">
                  No journals found. Create your first journal to get started.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Create Journal Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg w-full max-w-2xl p-6 shadow-xl">
            <h3 className="text-lg font-bold text-slate-800 mb-4">Create New Journal</h3>
            
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wide block mb-2">
                    Journal Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                    className="ojs-input"
                    placeholder="Journal of Example Studies"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wide block mb-2">
                    Subdomain *
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      required
                      value={formData.subdomain}
                      onChange={e => setFormData({ ...formData, subdomain: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '') })}
                      className="ojs-input flex-1"
                      placeholder="jes"
                      pattern="[a-z0-9-]+"
                    />
                    <span className="text-xs text-slate-500">.example.com</span>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wide block mb-2">
                    ISSN
                  </label>
                  <input
                    type="text"
                    value={formData.issn}
                    onChange={e => setFormData({ ...formData, issn: e.target.value })}
                    className="ojs-input"
                    placeholder="1234-5678"
                  />
                </div>

                <div className="col-span-2">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wide block mb-2">
                    Publisher
                  </label>
                  <input
                    type="text"
                    value={formData.publisher}
                    onChange={e => setFormData({ ...formData, publisher: e.target.value })}
                    className="ojs-input"
                    placeholder="University Press"
                  />
                </div>

                <div className="col-span-2">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wide block mb-2">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    value={formData.description}
                    onChange={e => setFormData({ ...formData, description: e.target.value })}
                    className="ojs-input"
                    placeholder="Brief description of the journal's scope and focus..."
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 text-sm font-bold text-slate-600 hover:bg-slate-100 rounded transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-bold text-white bg-[#007ab2] hover:bg-[#005a8e] rounded shadow-sm transition-colors"
                >
                  Create Journal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
