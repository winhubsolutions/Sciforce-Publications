"use client";

import { useState } from "react";
import { searchSubmissions } from "@/app/actions/search-actions";
import { Search, Calendar, User, FileText, ChevronRight, Loader2 } from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";

export default function SearchClient({ journalId, subdomain }: { journalId: string, subdomain: string }) {
  const [filters, setFilters] = useState({
    query: "",
    author: "",
    dateFrom: "",
    dateTo: ""
  });
  const [results, setResults] = useState<any[]>([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSearched(true);
    try {
      const data = await searchSubmissions(journalId, filters);
      setResults(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      <h1 className="text-2xl font-black text-[#1a2b3c] uppercase tracking-tighter mb-8 border-b-4 border-[#1a2b3c] pb-2 inline-block">
        Search
      </h1>

      <div className="ojs-box bg-white p-6 shadow-sm mb-12 border border-slate-200">
        <form onSubmit={handleSearch} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Search Query</label>
                    <div className="relative">
                        <input 
                            type="text" 
                            className="ojs-input pl-9" 
                            placeholder="Title, Abstract, or Keywords"
                            value={filters.query}
                            onChange={e => setFilters({...filters, query: e.target.value})}
                        />
                        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    </div>
                </div>
                <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Author</label>
                    <div className="relative">
                        <input 
                            type="text" 
                            className="ojs-input pl-9" 
                            placeholder="Author Name"
                            value={filters.author}
                            onChange={e => setFilters({...filters, author: e.target.value})}
                        />
                        <User className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    </div>
                </div>
            </div>

            <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Publication Date</label>
                <div className="flex items-center gap-4">
                    <input 
                        type="date" 
                        className="ojs-input" 
                        value={filters.dateFrom}
                        onChange={e => setFilters({...filters, dateFrom: e.target.value})}
                    />
                    <span className="text-slate-400 text-xs font-bold uppercase">—</span>
                    <input 
                        type="date" 
                        className="ojs-input" 
                        value={filters.dateTo}
                        onChange={e => setFilters({...filters, dateTo: e.target.value})}
                    />
                </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-slate-100">
                <button type="submit" disabled={loading} className="ojs-btn ojs-btn-primary px-8 flex items-center gap-2">
                    {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                    Search
                </button>
            </div>
        </form>
      </div>

      {searched && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                 <h2 className="text-sm font-black text-slate-500 uppercase tracking-widest">
                     {results.length} Result{results.length !== 1 && 's'} Found
                 </h2>
              </div>
              
              {results.length === 0 ? (
                  <div className="p-12 text-center text-slate-400 italic">
                      No results found matching your criteria.
                  </div>
              ) : (
                  <div className="space-y-6">
                      {results.map(submission => (
                          <div key={submission.id} className="bg-white border border-slate-200 p-6 shadow-sm hover:border-[#007ab2] transition-colors group">
                               <div className="flex justify-between items-start gap-4">
                                   <div className="space-y-2">
                                       <Link href={`/${subdomain}/article/${submission.id}`} className="text-lg font-bold text-[#1a2b3c] group-hover:text-[#007ab2] transition-colors">
                                            {submission.title}
                                       </Link>
                                       <div className="text-sm text-slate-600 font-medium">
                                           {submission.author?.fullName}
                                       </div>
                                       <div className="flex items-center gap-3 text-[10px] font-black text-slate-400 uppercase tracking-widest pt-2">
                                           {submission.issue && (
                                               <span>Vol {submission.issue.volume?.number}, No {submission.issue.number} ({submission.issue.year})</span>
                                           )}
                                            {submission.datePublished && (
                                               <span>{format(new Date(submission.datePublished), 'MMMM d, yyyy')}</span>
                                           )}
                                       </div>
                                       {submission.abstract && (
                                           <div className="pt-3 text-sm text-slate-500 leading-relaxed line-clamp-3">
                                               {submission.abstract}
                                           </div>
                                       )}
                                   </div>
                                   <Link 
                                      href={`/${subdomain}/article/${submission.id}`}
                                      className="px-4 py-2 bg-slate-100 text-[#007ab2] text-[10px] font-black uppercase tracking-widest hover:bg-[#007ab2] hover:text-white transition-colors"
                                    >
                                      PDF
                                   </Link>
                               </div>
                          </div>
                      ))}
                  </div>
              )}
          </div>
      )}
    </div>
  );
}
