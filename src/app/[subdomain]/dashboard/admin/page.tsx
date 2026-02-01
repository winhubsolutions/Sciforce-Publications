import { getJournalBySubdomain } from "@/lib/journal";
import { notFound } from "next/navigation";
import { Settings, Globe, Mail, ListTree, Save } from "lucide-react";
import DeveloperToolsPanel from "@/components/admin/DeveloperToolsPanel";

export default async function JournalSettingsPage({ 
  params 
}: { 
  params: Promise<{ subdomain: string }> 
}) {
  const { subdomain } = await params;
  const journal = await getJournalBySubdomain(subdomain);
  if (!journal) notFound();

  return (
    <div className="space-y-8 max-w-5xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Journal Settings</h1>
          <p className="text-slate-500">Configure your journal&apos;s identity and editorial policies.</p>
        </div>
        <button className="px-6 py-3 bg-indigo-600 text-white font-bold rounded-2xl shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all flex items-center gap-2">
          <Save className="w-4 h-4" /> Save Changes
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Navigation Tabs */}
        <aside className="space-y-1">
          <SettingsTab icon={<Globe className="w-4 h-4" />} label="Masthead" active />
          <SettingsTab icon={<Mail className="w-4 h-4" />} label="Contact" />
          <SettingsTab icon={<ListTree className="w-4 h-4" />} label="Sections" />
        </aside>

        {/* Content Area */}
        <div className="lg:col-span-3 space-y-8">
          <div className="bg-white rounded-3xl border border-slate-200 p-10 shadow-premium space-y-8">
            <section className="space-y-4">
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest">General Information</h3>
              <div className="grid grid-cols-1 gap-6">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2 uppercase tracking-tight">Journal Name</label>
                  <input 
                    type="text" 
                    defaultValue={journal.name}
                    className="w-full px-5 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2 uppercase tracking-tight">Abbreviation</label>
                  <input 
                    type="text" 
                    placeholder="e.g. JBME"
                    className="w-full px-5 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2 uppercase tracking-tight">Description</label>
                  <textarea 
                    rows={4}
                    defaultValue={journal.description || ''}
                    className="w-full px-5 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all resize-none"
                  />
                </div>
              </div>
            </section>

            <section className="space-y-4 pt-8 border-t border-slate-100">
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest">Identifiers</h3>
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2 uppercase tracking-tight">Online ISSN</label>
                  <input 
                    type="text" 
                    defaultValue={journal.issn || ''}
                    className="w-full px-5 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2 uppercase tracking-tight">DOI Prefix</label>
                  <input 
                    type="text" 
                    defaultValue={journal.doiPrefix || ''}
                    className="w-full px-5 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                  />
                </div>
              </div>
            </section>
          </div>
          
          <DeveloperToolsPanel journalId={journal.id} />
        </div>
      </div>
    </div>
  );
}

function SettingsTab({ icon, label, active = false }: { icon: React.ReactNode; label: string; active?: boolean }) {
  return (
    <button className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all text-sm ${active ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'}`}>
      {icon}
      {label}
    </button>
  );
}
