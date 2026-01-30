"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { 
  Search,
  Filter,
  ChevronDown,
  Clock
} from "lucide-react";
import { format } from "date-fns";

type Submission = {
  id: string;
  title: string;
  author: { fullName: string };
  stage: string;
  status: string;
  dateSubmitted: Date;
  subdomain: string;
};

interface EditorSubmissionsTableProps {
  submissions: Submission[];
}

export default function EditorSubmissionsTable({ submissions }: EditorSubmissionsTableProps) {
  const [activeTab, setActiveTab] = useState<"queue" | "unassigned" | "active" | "archives">("unassigned");
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const router = useRouter();

  const queues = {
    queue: submissions.filter(s => s.status !== "PUBLISHED" && s.status !== "REJECTED"),
    unassigned: submissions.filter(s => s.status === "SUBMITTED"),
    active: submissions.filter(s => s.status !== "PUBLISHED" && s.status !== "REJECTED"),
    archives: submissions.filter(s => s.status === "PUBLISHED" || s.status === "REJECTED"),
  };

  const rows = queues[activeTab];

  return (
    <div className="space-y-0">
      {/* OJS Tabstrip */}
      <div className="flex bg-[#e8eced] p-0.5 w-fit border border-[#cbd5e1] border-b-0">
        <QueueTab active={activeTab === "queue"} label="My Queue" count={queues.queue.length} onClick={() => setActiveTab("queue")} />
        <QueueTab active={activeTab === "unassigned"} label="Unassigned" count={queues.unassigned.length} onClick={() => setActiveTab("unassigned")} />
        <QueueTab active={activeTab === "active"} label="All Active" count={queues.active.length} onClick={() => setActiveTab("active")} />
        <QueueTab active={activeTab === "archives"} label="Archives" count={queues.archives.length} onClick={() => setActiveTab("archives")} />
      </div>

      <div className="bg-white border border-[#cbd5e1] shadow-none">
        {/* Filter Bar */}
        <div className="px-4 py-2 border-b border-slate-200 bg-[#f8fafc] flex items-center justify-between">
            <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest">
               {activeTab} submissions
            </div>
            <div className="flex items-center gap-2">
               <div className="relative">
                  <Search className="w-3.5 h-3.5 absolute left-2 top-2 text-slate-400" />
                  <input type="text" placeholder="Search..." className="pl-7 pr-3 py-1 bg-white border border-slate-300 text-[11px] w-40 outline-none focus:border-[#007ab2]" />
               </div>
               <button className="flex items-center gap-1 px-3 py-1 bg-white border border-slate-300 text-[10px] font-bold uppercase text-slate-600 hover:bg-slate-50">
                  <Filter className="w-3 h-3 text-[#007ab2]" /> Filters
               </button>
            </div>
        </div>

        {/* Industrial Table */}
        <div className="overflow-x-auto">
           <table className="ojs-table">
              <thead>
                 <tr>
                    <th className="w-16">ID</th>
                    <th className="w-2/5">Article Title & Authors</th>
                    <th>Stage</th>
                    <th>Status</th>
                    <th>Date</th>
                    <th className="text-right">Actions</th>
                 </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                 {rows.length === 0 ? (
                    <tr>
                       <td colSpan={6} className="p-12 text-center text-slate-400 italic text-xs">No items to display in this queue.</td>
                    </tr>
                 ) : (
                    rows.map(sub => (
                       <tr key={sub.id} className="hover:bg-slate-50 transition-colors group">
                          <td className="text-[10px] font-black text-slate-400 mono">
                             {sub.id.slice(-5).toUpperCase()}
                          </td>
                          <td className="py-3">
                             <div className="text-[10px] font-black text-[#007ab2] uppercase tracking-tighter mb-0.5">{sub.author.fullName}</div>
                             <div 
                                onClick={() => router.push(`/dashboard/editor/submission/${sub.id}`)}
                                className="text-xs font-bold text-slate-800 hover:underline cursor-pointer leading-tight"
                             >
                                {sub.title}
                             </div>
                          </td>
                          <td>
                             <span className="px-2 py-0.5 rounded-sm bg-indigo-50 text-[#1a2b3c] border border-indigo-100 text-[9px] font-black uppercase tracking-tight">
                                {sub.status === "SUBMITTED" ? "SUBMISSION" : sub.status}
                             </span>
                          </td>
                          <td className="text-[10px] text-slate-500 font-bold uppercase flex items-center gap-1 mt-2">
                             <Clock className="w-3 h-3 opacity-50" />
                             {sub.status === "SUBMITTED" ? "Awaiting Assignment" : "In Progress"}
                          </td>
                          <td className="text-[10px] font-bold text-slate-500 whitespace-nowrap">
                             {format(new Date(sub.dateSubmitted), "yyyy-MM-dd")}
                          </td>
                          <td className="text-right">
                             <div className="relative inline-flex ml-auto group/dropdown">
                                <button 
                                   onClick={() => router.push(`/dashboard/editor/submission/${sub.id}`)}
                                   className="px-3 py-1 bg-white text-[10px] font-bold text-[#007ab2] hover:bg-slate-50 border border-slate-300 border-r-0 rounded-l-sm"
                                >
                                   View
                                </button>
                                <button 
                                   onClick={() => setActiveDropdown(activeDropdown === sub.id ? null : sub.id)}
                                   className="px-1.5 py-1 bg-white hover:bg-slate-50 border border-slate-300 rounded-r-sm"
                                >
                                   <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                                </button>
                                
                                {activeDropdown === sub.id && (
                                    <div className="absolute right-0 top-full mt-1 w-32 bg-white border border-slate-200 shadow-xl rounded-sm z-[100] py-1 flex flex-col items-start">
                                        <button 
                                            onClick={() => {
                                                router.push(`/dashboard/editor/submission/${sub.id}`);
                                                setActiveDropdown(null);
                                            }}
                                            className="w-full text-left px-3 py-1.5 text-[10px] font-bold text-slate-600 hover:bg-slate-50 hover:text-[#007ab2]"
                                        >
                                            Review
                                        </button>
                                        <button 
                                            onClick={() => {
                                                alert("Activity Log feature coming soon");
                                                setActiveDropdown(null);
                                            }}
                                            className="w-full text-left px-3 py-1.5 text-[10px] font-bold text-slate-600 hover:bg-slate-50 hover:text-[#007ab2]"
                                        >
                                            Activity Log
                                        </button>
                                        <div className="w-full border-t border-slate-100 my-1"></div>
                                        <button 
                                            onClick={() => {
                                                if(confirm("Are you sure you want to delete this submission?")) {
                                                    alert("Delete functionality pending API integration.");
                                                }
                                                setActiveDropdown(null);
                                            }}
                                            className="w-full text-left px-3 py-1.5 text-[10px] font-bold text-red-600 hover:bg-red-50"
                                        >
                                            Delete
                                        </button>
                                    </div>
                                )}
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

function QueueTab({ active, label, count, onClick }: { active: boolean, label: string, count: number, onClick: () => void }) {
    return (
        <button 
            onClick={onClick}
            className={`px-4 py-1.5 text-[10px] font-black uppercase tracking-widest border-r border-[#cbd5e1] flex items-center gap-2 transition-all ${active ? 'bg-white text-[#1a2b3c] border-t-2 border-t-[#007ab2]' : 'text-slate-500 hover:bg-white/50'}`}
        >
            {label}
            <span className={`px-1.5 py-0.5 rounded-sm text-[9px] ${active ? 'bg-[#1a2b3c] text-white' : 'bg-slate-200 text-slate-500'}`}>
               {count}
            </span>
        </button>
    );
}
