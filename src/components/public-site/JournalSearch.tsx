"use client";

import { useState, useEffect } from "react";
import { Journal } from "@prisma/client";
import JournalCard from "./JournalCard";
import { globalSearch, SearchResult } from "@/app/actions/search-actions";
import { Loader2, FileText, BookOpen, ExternalLink, Calendar } from "lucide-react";
import Link from "next/link";

interface JournalSearchProps {
  journals: Journal[];
  primaryColor: string;
  rootDomain: string;
}

export default function JournalSearch({ journals, primaryColor, rootDomain }: JournalSearchProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[] | null>(null);
  const [loading, setLoading] = useState(false);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(async () => {
      if (query.trim().length >= 2) {
        setLoading(true);
        try {
          const res = await globalSearch(query);
          setResults(res);
        } catch (e) {
          console.error(e);
        } finally {
          setLoading(false);
        }
      } else {
        setResults(null); 
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [query]);

  // Separate results by type
  const journalResults = results?.filter(r => r.type === 'journal') || [];
  const articleResults = results?.filter(r => r.type === 'article') || [];

  return (
    <div className="space-y-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 border-b border-slate-200 pb-4 gap-4">
        <div>
          <h2 className="text-2xl font-serif font-bold text-slate-800 mb-2">
            {query.length >= 2 ? `Search Results for "${query}"` : "Hosted Journals"}
          </h2>
          <p className="text-slate-500 text-sm">
            {query.length >= 2 
              ? "Searching across all journals and articles..."
              : `Explore our collection of ${journals.length} active publications`
            }
          </p>
        </div>
        
        <div className="relative w-full md:w-80">
          <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
             {loading ? <Loader2 className="w-4 h-4 animate-spin text-slate-400" /> : (
                <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
             )}
          </div>
          <input 
            type="text" 
            placeholder="Search journals and articles..." 
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-white border border-slate-300 rounded-sm text-sm outline-none transition-all shadow-sm focus:ring-2"
            style={{ 
              borderColor: query ? primaryColor : '#ddd',
              // @ts-expect-error - dynamic css variable
              '--tw-ring-color': `${primaryColor}20`
            }}
          />
        </div>
      </div>

      {loading ? (
         <div className="py-20 text-center">
            <Loader2 className="w-8 h-8 animate-spin mx-auto text-slate-300 mb-4" />
            <p className="text-slate-500 text-sm font-bold uppercase tracking-widest">Searching...</p>
         </div>
      ) : results !== null ? (
        // SEARCH RESULTS VIEW
        <div className="space-y-12 animate-in fade-in duration-300">
           {results.length === 0 && (
              <div className="bg-white p-12 text-center rounded-sm border border-slate-200 shadow-sm">
                 <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-2xl text-slate-400">?</span>
                 </div>
                 <h3 className="text-lg font-bold text-slate-800 mb-2">No Results Found</h3>
                 <p className="text-slate-500">No journals or articles match your search criteria.</p>
                 <button 
                   onClick={() => setQuery("")}
                   className="mt-4 text-sm font-bold hover:underline"
                   style={{ color: primaryColor }}
                 >
                   Clear search
                 </button>
              </div>
           )}

           {/* Journals Section */}
           {journalResults.length > 0 && (
             <section>
                <div className="flex items-center gap-2 mb-6 pb-2 border-b border-slate-100">
                    <BookOpen className="w-5 h-5 text-slate-400" />
                    <h3 className="text-sm font-black text-slate-500 uppercase tracking-widest">Journals ({journalResults.length})</h3>
                </div>
                <div className="grid grid-cols-1 gap-6">
                  {journalResults.map((j) => {
                     // Find the full journal object if possible, otherwise construct a partial
                     const original = journals.find(oj => oj.id === j.id);
                     if (original) {
                       return <JournalCard key={j.id} journal={original} primaryColor={primaryColor} rootDomain={rootDomain} />
                     }
                     // Fallback for journals not in initial list (shouldn't happen often for site index)
                     return (
                         <div key={j.id} className="bg-white border border-slate-200 p-6 rounded-sm shadow-sm hover:shadow-md transition-shadow">
                            <h4 className="font-serif font-bold text-xl mb-2">
                               <a href={j.url} className="hover:underline" style={{ color: primaryColor }}>{j.title}</a>
                            </h4>
                            <p className="text-slate-600 text-sm">{j.description}</p>
                         </div>
                     );
                  })}
                </div>
             </section>
           )}

           {/* Articles Section */}
           {articleResults.length > 0 && (
             <section>
                <div className="flex items-center gap-2 mb-6 pb-2 border-b border-slate-100">
                    <FileText className="w-5 h-5 text-slate-400" />
                    <h3 className="text-sm font-black text-slate-500 uppercase tracking-widest">Articles ({articleResults.length})</h3>
                </div>
                <div className="space-y-4">
                  {articleResults.map((article) => (
                    <article key={article.id} className="bg-white border border-slate-200 p-6 rounded-sm shadow-sm hover:border-slate-300 transition-colors group">
                       <div className="flex flex-col md:flex-row gap-4 justify-between md:items-start">
                          <div className="flex-1">
                             <div className="text-[10px] uppercase font-bold text-slate-400 mb-1 flex items-center gap-2">
                                <span className="text-[#007ab2]">{article.journalName}</span>
                                {article.datePublished && (
                                   <>
                                     <span>•</span>
                                     <span className="flex items-center gap-1">
                                       <Calendar className="w-3 h-3" />
                                       {new Date(article.datePublished).toLocaleDateString()}
                                     </span>
                                   </>
                                )}
                             </div>
                             <h4 className="text-lg font-serif font-bold mb-2 group-hover:text-[#007ab2] transition-colors leading-tight">
                                <a href={article.url} className="focus:outline-none">
                                  {article.title}
                                </a>
                             </h4>
                             <div className="text-sm text-slate-600 italic mb-3">
                                {article.authors}
                             </div>
                             {article.description && (
                               <p className="text-sm text-slate-500 line-clamp-2 leading-relaxed">
                                  {article.description}
                               </p>
                             )}
                          </div>
                          
                          <div className="shrink-0 pt-2 md:pt-0">
                             <a 
                               href={article.url}
                               className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold uppercase tracking-wider text-white rounded-sm hover:opacity-90 transition-opacity whitespace-nowrap"
                               style={{ backgroundColor: primaryColor }}
                             >
                               View Article <ExternalLink className="w-3 h-3" />
                             </a>
                          </div>
                       </div>
                    </article>
                  ))}
                </div>
             </section>
           )}
        </div>
      ) : (
        // DEFAULT LIST VIEW (Journals only)
        <div className="grid grid-cols-1 gap-6">
          {journals.map((journal) => (
            <JournalCard 
              key={journal.id} 
              journal={journal} 
              primaryColor={primaryColor}
              rootDomain={rootDomain}
            />
          ))}
        </div>
      )}
    </div>
  );
}
