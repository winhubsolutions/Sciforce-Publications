"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { 
  Search,
  Filter,
  ChevronDown,
  Clock,
  PlusCircle
} from "lucide-react";
import { format } from "date-fns";
import { deleteSubmission } from "@/app/actions/submission-actions";

type Submission = {
  id: string;
  title: string;
  author: { fullName: string };
  stage: string;
  status: string;
  dateSubmitted: Date;
  subdomain: string;
  section: string;
};

interface EditorSubmissionsTableProps {
  submissions: Submission[];
}

export default function EditorSubmissionsTable({ submissions }: EditorSubmissionsTableProps) {
  const [activeTab, setActiveTab] = useState<"queue" | "unassigned" | "active" | "archives">("unassigned");
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [isFiltersVisible, setIsFiltersVisible] = useState(true);
  
  // Filter States
  const [stageFilter, setStageFilter] = useState<string | null>(null);
  const [sectionFilter, setSectionFilter] = useState<string | null>(null);
  const [daysActivityFilter, setDaysActivityFilter] = useState<number>(0);
  const [issueSearch, setIssueSearch] = useState("");

  const router = useRouter();

  // Extract unique sections for filter list
  const sections = useMemo(() => {
    const unique = new Set(submissions.map(s => s.section).filter(Boolean));
    return Array.from(unique);
  }, [submissions]);

  // Derived Data
  const queues = useMemo(() => ({
    queue: submissions.filter(s => s.status !== "PUBLISHED" && s.status !== "REJECTED"), // Placeholder logic for "My Assigned"
    unassigned: submissions.filter(s => s.status === "SUBMITTED"),
    active: submissions.filter(s => s.status !== "PUBLISHED" && s.status !== "REJECTED"),
    archives: submissions.filter(s => s.status === "PUBLISHED" || s.status === "REJECTED"),
  }), [submissions]);

  const currentQueueSubmissions = queues[activeTab];

  const filteredSubmissions = useMemo(() => {
    return currentQueueSubmissions.filter(sub => {
       // Search Query (Global)
       const query = searchQuery.toLowerCase();
       const matchesSearch = 
          sub.title.toLowerCase().includes(query) || 
          sub.author.fullName.toLowerCase().includes(query) ||
          sub.id.toLowerCase().includes(query);
       
       if (!matchesSearch) return false;

       // Stage Filter
       if (stageFilter && sub.stage !== stageFilter) return false;

       // Section Filter
       if (sectionFilter && sub.section !== sectionFilter) return false;

       // Issue Filter (Mock)
       if (issueSearch && !sub.title.toLowerCase().includes(issueSearch.toLowerCase())) return false; // Placeholder

       return true;
    });
  }, [currentQueueSubmissions, searchQuery, stageFilter, sectionFilter, issueSearch]);

  const toggleStageFilter = (stage: string) => {
      setStageFilter(prev => prev === stage ? null : stage);
  };
  
  const toggleSectionFilter = (section: string) => {
      setSectionFilter(prev => prev === section ? null : section);
  };

  return (
    <div className="space-y-0 text-[#333]"> 
      {/* Top Tabs */}
      <div className="flex bg-slate-50 border-b border-slate-200 px-10 pt-6">
        <TabButton active={activeTab === "queue"} label="My Queue" count={queues.queue.length} onClick={() => setActiveTab("queue")} />
        <TabButton active={activeTab === "unassigned"} label="Unassigned" count={queues.unassigned.length} onClick={() => setActiveTab("unassigned")} />
        <TabButton active={activeTab === "active"} label="Active" count={queues.active.length} onClick={() => setActiveTab("active")} />
        <TabButton active={activeTab === "archives"} label="Archived" count={queues.archives.length} onClick={() => setActiveTab("archives")} />
      </div>

      {/* Main Content Area */}
      <div className="mx-10 mb-12 bg-white border border-slate-200 border-t-0 p-10 min-h-[600px] shadow-[0_10px_30px_-15px_rgba(0,0,0,0.08)]">
         
         {/* Header Row */}
         <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
            <h2 className="text-xl font-bold text-slate-800">
                {activeTab === "queue" ? "My Assigned" : 
                 activeTab === "unassigned" ? "Unassigned Submissions" :
                 activeTab === "active" ? "All Active Submissions" : "Archived Submissions"}
            </h2>

            <div className="flex items-center gap-3 w-full md:w-auto">
                <div className="relative flex-1 md:w-72">
                    <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                    <input 
                        type="text" 
                        placeholder="Search submissions..." 
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-md text-[13px] focus:ring-1 focus:ring-[var(--ojs-primary)] focus:border-[var(--ojs-primary)] outline-none bg-slate-50/50 transition-all"
                    />
                </div>
                <button 
                    onClick={() => setIsFiltersVisible(!isFiltersVisible)}
                    className={`px-4 py-2 text-[12px] font-bold rounded-md flex items-center gap-2 transition-all ${isFiltersVisible ? 'bg-slate-800 text-white' : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'}`}
                >
                    <Filter className="w-3.5 h-3.5" />
                    Filters
                </button>
                <button 
                    onClick={() => router.push('/dashboard/author/submit')}
                    className="ojs-btn ojs-btn-primary h-[38px] px-6"
                >
                    New Submission
                </button>
            </div>
         </div>

         <div className="flex gap-0">
            {/* Sidebar Filters */}
            {isFiltersVisible && (
                <div className="w-52 flex-shrink-0 space-y-6 animate-in slide-in-from-left duration-200 border-r border-slate-200 pr-8 mr-8">
                    <div>
                        <h3 className="flex items-center gap-2 font-bold text-[#333] mb-4 text-sm">
                            <Filter className="w-3 h-3" /> Filters
                        </h3>
                        
                        <div className="space-y-2">
                            <button className="text-[#007ab2] text-sm hover:underline block">Overdue</button>
                            <button className="text-[#007ab2] text-sm hover:underline block">Incomplete</button>
                        </div>
                    </div>

                    <div>
                        <h4 className="font-bold text-[#333] text-sm mb-2">Stages</h4>
                        <div className="space-y-1">
                            {["Submission", "Review", "Copyediting", "Production"].map(stage => (
                                <button 
                                    key={stage}
                                    onClick={() => toggleStageFilter(stage.toUpperCase())}
                                    className={`text-sm block text-left w-full hover:underline ${stageFilter === stage.toUpperCase() ? 'font-bold text-[#333] bg-gray-100 rounded px-1 -ml-1' : 'text-[#007ab2]'}`}
                                >
                                    {stage}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div>
                        <h4 className="font-bold text-[#333] text-sm mb-2">Activity</h4>
                        <div className="space-y-2">
                            <label className="text-xs text-[#666]">Days since last activity</label>
                            <input 
                                type="range" 
                                min="0" 
                                max="30" 
                                value={daysActivityFilter} 
                                onChange={e => setDaysActivityFilter(parseInt(e.target.value))}
                                className="w-full h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                            />
                            <div className="flex justify-between items-center text-xs text-[#666] border border-[#ddd] p-1 rounded-sm bg-white">
                                <PlusCircle className="w-3 h-3 text-[#ccc]" />
                                <span>{daysActivityFilter}</span>
                            </div>
                        </div>
                    </div>

                    <div>
                        <h4 className="font-bold text-[#333] text-sm mb-2">Sections</h4>
                        <div className="space-y-1">
                            {sections.map(section => (
                                <button 
                                    key={section}
                                    onClick={() => toggleSectionFilter(section)}
                                    className={`text-sm block text-left w-full hover:underline ${sectionFilter === section ? 'font-bold text-[#333] bg-gray-100 rounded px-1 -ml-1' : 'text-[#007ab2]'}`}
                                >
                                    {section}
                                </button>
                            ))}
                            {sections.length === 0 && <span className="text-xs text-gray-400 italic">No sections found</span>}
                        </div>
                    </div>

                     <div>
                        <h4 className="font-bold text-[#333] text-sm mb-2">Issues</h4>
                        <input 
                            type="text" 
                            className="w-full border border-[#ccc] p-1 text-sm rounded-sm"
                            value={issueSearch}
                            onChange={e => setIssueSearch(e.target.value)}
                        />
                    </div>
                </div>
            )}

            {/* Table Area */}
            <div className="flex-1 overflow-x-auto min-w-0">
                <table className="ojs-table">
                    <thead>
                        <tr>
                            <th className="w-16">ID</th>
                            <th>Article Title & Authors</th>
                            <th className="w-24">Stage</th>
                            <th className="w-32">Status</th>
                            <th className="w-28">Date</th>
                            <th className="w-20 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredSubmissions.length === 0 ? (
                            <tr>
                                <td colSpan={6} className="py-8 text-center text-gray-500 italic">No submissions found.</td>
                            </tr>
                        ) : (
                            filteredSubmissions.map(sub => (
                                <tr key={sub.id} className="border-t border-[#eee] hover:bg-[#fcfcfc] group">
                                    <td className="py-4 text-xs font-mono text-slate-400">
                                        {sub.id.substring(0, 4).toUpperCase()}
                                    </td>
                                    <td className="py-4">
                                        <div className="text-[12px] font-bold text-[var(--ojs-primary)] mb-0.5">
                                            {sub.author.fullName}
                                        </div>
                                        <div className="text-[14px] font-bold text-slate-800 leading-snug">
                                            {sub.title}
                                        </div>
                                    </td>
                                    <td className="py-4">
                                        <span className="pkpBadge pkpBadge--primary !text-[9px] !px-1.5">
                                            {sub.stage === "SUBMISSION" ? "Submission" : sub.stage}
                                        </span>
                                    </td>
                                    <td className="py-4 text-xs text-slate-600 font-medium">
                                        <div className="flex items-center gap-1.5">
                                            <div className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                                            Needs Attention
                                        </div>
                                    </td>
                                    <td className="py-4 text-xs text-slate-400 font-bold">
                                        {format(new Date(sub.dateSubmitted), "MMM d, yyyy")}
                                    </td>
                                    <td className="py-4 text-right">
                                        <div className="flex items-center justify-end gap-0">
                                            <button 
                                                onClick={() => router.push(`/dashboard/editor/submission/${sub.id}`)}
                                                className="px-3 py-1 text-xs font-bold text-[#007ab2] bg-white border border-[#ccc] hover:bg-[#f0f9ff] rounded-l-sm"
                                            >
                                                View
                                            </button>
                                            <div className="relative">
                                                <button 
                                                    onClick={() => setActiveDropdown(activeDropdown === sub.id ? null : sub.id)}
                                                    className="px-1 py-1 text-[#007ab2] bg-white border border-[#ccc] border-l-0 hover:bg-[#f0f9ff] rounded-r-sm h-[26px]" // Matched height roughly
                                                >
                                                    <ChevronDown className="w-3 h-3" />
                                                </button>
                                                 {activeDropdown === sub.id && (
                                                    <div className="absolute right-0 top-full mt-1 w-40 bg-white border border-slate-200 shadow-xl rounded-sm z-[100] py-1 flex flex-col items-start">
                                                        <button 
                                                            onClick={async () => {
                                                                if(confirm("Are you sure you want to delete?")) {
                                                                    await deleteSubmission(sub.id);
                                                                    router.refresh();
                                                                }
                                                                setActiveDropdown(null);
                                                            }}
                                                            className="w-full text-left px-3 py-1.5 text-xs text-red-600 hover:bg-slate-50 font-bold"
                                                        >
                                                            Delete
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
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
    </div>
  );
}

function TabButton({ active, label, count, onClick }: { active: boolean, label: string, count: number, onClick: () => void }) {
    return (
        <button 
            onClick={onClick}
            className={`px-10 py-3.5 text-[13px] font-bold flex items-center gap-2.5 transition-all relative ${
                active 
                ? 'bg-white text-slate-800 border-x border-slate-200 z-10 shadow-[0_-5px_15px_-5px_rgba(0,0,0,0.05)]' 
                : 'bg-slate-100/80 text-slate-500 hover:bg-slate-50 hover:text-slate-700 border-transparent'
            }`}
            style={{ 
                borderTop: active ? '3px solid var(--ojs-primary)' : '3px solid transparent',
                borderTopLeftRadius: '6px',
                borderTopRightRadius: '6px',
                marginBottom: '-1px'
            }}
        >
            {label}
            {count > 0 && (
                <span className={`inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-[10px] font-black ${
                    active ? 'bg-slate-100 text-slate-600' : 'bg-white text-slate-400 border border-slate-200'
                }`}>
                    {count}
                </span>
            )}
        </button>
    );
}
