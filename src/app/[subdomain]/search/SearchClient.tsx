"use client";

import { useState } from "react";
import { searchSubmissions } from "@/app/actions/search-actions";
import { Search, User, Loader2 } from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";

interface SearchResult {
  id: string;
  title: string;
  abstract?: string | null;
  author: {
    fullName: string;
    affiliation?: string | null;
  };
  datePublished?: Date | null;
  issue?: {
    number: string;
    year: number;
    volume?: { number: number } | null;
  } | null;
}

export default function SearchClient({ journalId }: { journalId: string; subdomain: string }) {
  const [filters, setFilters] = useState({
    query: "",
    author: "",
    dateFrom: "",
    dateTo: ""
  });
  const [results, setResults] = useState<SearchResult[]>([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSearched(true);
    try {
      const data = await searchSubmissions(journalId, filters) as unknown as SearchResult[];
      setResults(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-6 py-20">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-black text-white uppercase tracking-tighter drop-shadow-lg mb-4">
          Search
        </h1>
        <p className="text-blue-100 text-lg font-medium max-w-2xl mx-auto leading-relaxed">
          Find articles, research papers, and authors across our journal.
        </p>
      </div>

      <div className="bg-white p-8 md:p-10 shadow-2xl rounded-2xl border border-slate-200 mb-16 mx-auto max-w-4xl">
        <form onSubmit={handleSearch} className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                    <label className="text-[11px] font-bold text-slate-600 uppercase tracking-widest pl-1">Search KEYWORDS</label>
                    <div className="relative group">
                        <input 
                            type="text" 
                            className="w-full pl-11 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#007ab2]/20 focus:border-[#007ab2] transition-all outline-none text-slate-800 placeholder:text-slate-400 font-medium group-hover:bg-white" 
                            placeholder="Title, Abstract, or Keywords"
                            value={filters.query}
                            onChange={e => setFilters({...filters, query: e.target.value})}
                        />
                        <Search className="w-5 h-5 text-slate-400 absolute left-4 top-3.5 group-focus-within:text-[#007ab2] transition-colors" />
                    </div>
                </div>
                <div className="space-y-2">
                    <label className="text-[11px] font-bold text-slate-600 uppercase tracking-widest pl-1">Author Name</label>
                    <div className="relative group">
                        <input 
                            type="text" 
                            className="w-full pl-11 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#007ab2]/20 focus:border-[#007ab2] transition-all outline-none text-slate-800 placeholder:text-slate-400 font-medium group-hover:bg-white" 
                            placeholder="e.g. John Doe"
                            value={filters.author}
                            onChange={e => setFilters({...filters, author: e.target.value})}
                        />
                        <User className="w-5 h-5 text-slate-400 absolute left-4 top-3.5 group-focus-within:text-[#007ab2] transition-colors" />
                    </div>
                </div>
            </div>

            <div className="space-y-2">
                <label className="text-[11px] font-bold text-slate-600 uppercase tracking-widest pl-1">Publication Date Range</label>
                <div className="flex flex-col sm:flex-row items-center gap-4">
                    <input 
                        type="date" 
                        className="w-full px-4 py-3 bg-white/50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#007ab2]/20 focus:border-[#007ab2] transition-all outline-none text-slate-700 font-medium hover:bg-white" 
                        value={filters.dateFrom}
                        onChange={e => setFilters({...filters, dateFrom: e.target.value})}
                    />
                    <span className="text-slate-400 text-sm font-bold uppercase hidden sm:inline-block">to</span>
                    <input 
                        type="date" 
                        className="w-full px-4 py-3 bg-white/50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#007ab2]/20 focus:border-[#007ab2] transition-all outline-none text-slate-700 font-medium hover:bg-white" 
                        value={filters.dateTo}
                        onChange={e => setFilters({...filters, dateTo: e.target.value})}
                    />
                </div>
            </div>

            <div className="pt-4 flex justify-center sm:justify-end">
                <button type="submit" disabled={loading} className="w-full sm:w-auto px-10 py-3.5 bg-[#007ab2] text-white text-sm font-bold uppercase tracking-wider rounded-lg shadow-lg hover:bg-[#005a8e] hover:shadow-xl hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed">
                    {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5" />}
                    Search Journal
                </button>
            </div>
        </form>
      </div>

      {searched && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="flex items-center justify-between border-b border-white/20 pb-2">
                 <h2 className="text-sm font-black text-slate-200 uppercase tracking-widest drop-shadow-sm">
                     {results.length} Result{results.length !== 1 && 's'} Found
                 </h2>
              </div>
              
              {results.length === 0 ? (
                  <div className="p-12 text-center text-slate-200 italic bg-white/10 backdrop-blur-sm rounded-md border border-white/10">
                      No results found matching your criteria.
                  </div>
              ) : (
                  <div className="space-y-6">
                      {results.map(submission => (
                          <div key={submission.id} className="bg-white/90 backdrop-blur-sm border border-white/20 p-6 shadow-md hover:border-[#007ab2] transition-colors group rounded-md">
                               <div className="flex justify-between items-start gap-4">
                                   <div className="space-y-2">
                                       <Link href={`/article/view/${submission.id}`} className="text-lg font-bold text-[#1a2b3c] group-hover:text-[#007ab2] transition-colors">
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
