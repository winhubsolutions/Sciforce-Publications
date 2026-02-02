"use client";

import { useState, useTransition } from "react";
import { Building2, Search, Trash2, Edit, Globe, Shield, Plus, CheckCircle2, XCircle } from "lucide-react";
import { deleteInstitution, updateInstitutionDetails } from "@/app/actions/admin/institution-actions";
import { format } from "date-fns";

interface Institution {
  id: string;
  journalName: string;
  journalSubdomain: string;
  userName: string;
  userEmail: string;
  status: string;
  startDate: Date;
  endDate: Date | null;
  details: {
    name: string;
    ipRanges: string[];
  };
}

export default function InstitutionsClient({ initialInstitutions }: { initialInstitutions: Institution[] }) {
  const [institutions, setInstitutions] = useState(initialInstitutions);
  const [search, setSearch] = useState("");
  const [isPending, startTransition] = useTransition();

  const filtered = institutions.filter(i => 
    i.details.name.toLowerCase().includes(search.toLowerCase()) ||
    i.journalName.toLowerCase().includes(search.toLowerCase()) ||
    i.details.ipRanges.some(ip => ip.includes(search))
  );

  const handleDelete = (id: string) => {
    if (!confirm("Are you sure you want to delete this institutional subscription?")) return;
    startTransition(async () => {
      const res = await deleteInstitution(id);
      if (res.success) {
        setInstitutions(prev => prev.filter(i => i.id !== id));
      }
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black text-slate-800 tracking-tight">Institutions Registry</h2>
          <p className="text-slate-500 text-sm font-medium">Manage global institutional access and IP-based subscriptions.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="bg-emerald-50 text-emerald-700 px-4 py-2 rounded-xl border border-emerald-100 flex items-center gap-2">
            <Shield className="w-4 h-4" />
            <span className="text-xs font-bold font-mono tracking-tighter uppercase">Global Policy Active</span>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center gap-3 bg-slate-50/50">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text"
              placeholder="Filter by name, journal, or IP range..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-xl pl-10 pr-4 py-2 text-sm focus:ring-2 focus:ring-blue-500/20 outline-none transition-all"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 text-[10px] uppercase font-black tracking-widest text-slate-400 border-b border-slate-100">
                <th className="px-6 py-4">Institution / Subscriber</th>
                <th className="px-6 py-4">Target Journal</th>
                <th className="px-6 py-4">IP Ranges</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Start / End</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-400 font-medium italic text-sm">
                    No matching institutions found in the registry.
                  </td>
                </tr>
              ) : (
                filtered.map((inst) => (
                  <tr key={inst.id} className="group hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600">
                          <Building2 className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="text-sm font-bold text-slate-800">{inst.details.name}</div>
                          <div className="text-[10px] text-slate-500 font-medium">{inst.userName} ({inst.userEmail})</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Globe className="w-3.5 h-3.5 text-slate-400" />
                        <span className="text-[11px] font-bold text-blue-600 uppercase tracking-tight">{inst.journalName}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-1">
                        {inst.details.ipRanges.map((ip, idx) => (
                          <span key={idx} className="text-[9px] font-mono bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded leading-none border border-slate-200">
                            {ip}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded-md ${
                        inst.status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                      }`}>
                        {inst.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-[10px] font-bold text-slate-500">
                        {format(new Date(inst.startDate), 'MMM d, yyyy')}
                      </div>
                      <div className="text-[9px] text-slate-400">
                        {inst.endDate ? format(new Date(inst.endDate), 'MMM d, yyyy') : 'Permanent'}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all">
                          <Edit className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleDelete(inst.id)}
                          className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all"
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
    </div>
  );
}
