"use client";

import { useState } from "react";
import { resetJournal, seedJournal, createNewIssue } from "@/app/actions/developer-actions";
import { Loader2, Trash2, Database, BookOpen } from "lucide-react";

interface DeveloperToolsProps {
  journalId: string;
}

export default function DeveloperToolsPanel({ journalId }: DeveloperToolsProps) {
  const [loading, setLoading] = useState<string | null>(null);

  const handleAction = async (action: string, fn: (id: string) => Promise<{ success: boolean; message: string }>) => {
    if (action === "reset" && !confirm("WARNING: This will delete ALL submissions and issues. Are you sure?")) return;
    
    setLoading(action);
    const res = await fn(journalId);
    setLoading(null);
    
    if (res.success) alert(res.message);
    else alert("Error: " + res.message);
  };

  return (
    <div className="bg-white border border-red-200 rounded-lg overflow-hidden shadow-sm mt-8">
      <div className="bg-red-50 px-6 py-4 border-b border-red-100 flex items-center gap-3">
        <Database className="w-5 h-5 text-red-700" />
        <div>
           <h3 className="text-sm font-bold text-red-900 uppercase tracking-wider">Developer / Demo Tools</h3>
           <p className="text-xs text-red-600">Use these tools to manage test data. Be careful in production.</p>
        </div>
      </div>
      
      <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Reset */}
        <div className="p-4 border border-dashed border-red-300 rounded bg-red-50/50 flex flex-col gap-3">
           <div className="flex items-center gap-2 text-red-800 font-bold text-sm">
             <Trash2 className="w-4 h-4" />
             Reset Journal Data
           </div>
           <p className="text-xs text-gray-600">Deletes all submissions, issues, and files. Keeps settings.</p>
           <button 
             onClick={() => handleAction("reset", resetJournal)}
             disabled={!!loading}
             className="mt-auto w-full py-2 bg-white border border-red-300 text-red-700 font-bold text-xs rounded hover:bg-red-100 disabled:opacity-50"
           >
             {loading === "reset" ? <Loader2 className="w-3 h-3 animate-spin mx-auto"/> : "Reset DB"}
           </button>
        </div>

        {/* Seed */}
        <div className="p-4 border border-dashed border-blue-300 rounded bg-blue-50/50 flex flex-col gap-3">
           <div className="flex items-center gap-2 text-blue-800 font-bold text-sm">
             <Database className="w-4 h-4" />
             Generate Dummy Data
           </div>
           <p className="text-xs text-gray-600">Creates authors, submissions in various statuses (Review, Production).</p>
           <button 
             onClick={() => handleAction("seed", seedJournal)}
             disabled={!!loading}
             className="mt-auto w-full py-2 bg-white border border-blue-300 text-blue-700 font-bold text-xs rounded hover:bg-blue-100 disabled:opacity-50"
           >
             {loading === "seed" ? <Loader2 className="w-3 h-3 animate-spin mx-auto"/> : "Generate Data"}
           </button>
        </div>

        {/* Issue Cycle */}
        <div className="p-4 border border-dashed border-green-300 rounded bg-green-50/50 flex flex-col gap-3">
           <div className="flex items-center gap-2 text-green-800 font-bold text-sm">
             <BookOpen className="w-4 h-4" />
             Cycle Issue
           </div>
           <p className="text-xs text-gray-600">Create new &quot;Current Issue&quot;. Moves old Current to Archive.</p>
           <button 
             onClick={() => handleAction("issue", createNewIssue)}
             disabled={!!loading}
             className="mt-auto w-full py-2 bg-white border border-green-300 text-green-700 font-bold text-xs rounded hover:bg-green-100 disabled:opacity-50"
           >
             {loading === "issue" ? <Loader2 className="w-3 h-3 animate-spin mx-auto"/> : "Create New Issue"}
           </button>
        </div>
      </div>
    </div>
  );
}
