"use client";

import { useState, useEffect, useMemo } from "react";
import { Journal } from "@prisma/client";
import { globalSearch, SearchResult } from "@/app/actions/search-actions";
import { Search, ChevronDown, ExternalLink, Link as LinkIcon, Share2, Filter, Loader2 } from "lucide-react";
import { PlatformStats } from "@/app/actions/stats-actions";
import Link from 'next/link';

interface DetailedSearchProps {
  journals: Journal[];
  primaryColor: string;
  rootDomain: string;
  stats: PlatformStats;
  initialQuery?: string;
  initialType?: 'journals' | 'articles';
}

const SEARCH_FIELDS = [
  "All fields",
  "Title",
  "Abstract",
  "Keywords",
  "Subject",
  "Author",
  "ORCID",
  "DOI",
  "Language"
];


export default function DetailedSearch({ journals, primaryColor, rootDomain, stats, initialQuery, initialType }: DetailedSearchProps) {
  const [query, setQuery] = useState(initialQuery || "");
  const [searchField, setSearchField] = useState(SEARCH_FIELDS[0]);
  const [results, setResults] = useState<SearchResult[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [isNavigating, setIsNavigating] = useState(false);
  const [selectedYears, setSelectedYears] = useState<number[]>([]);
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([]);
  const [selectedJournalNames, setSelectedJournalNames] = useState<string[]>([]);
  const [subjectQuery, setSubjectQuery] = useState("");
  const [withoutFees, setWithoutFees] = useState(false);
  const [authorRetainsRights, setAuthorRetainsRights] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [resultsPerPage, setResultsPerPage] = useState(10);
  const [sortBy, setSortBy] = useState("Added to(newest first)");
  
  const searchType = initialType || 'journals';
  
  // Effect to perform search on initial load or navigation (prop changes)
  useEffect(() => {
     const performSearch = async () => {
         setLoading(true);
         try {
             const res = await globalSearch(initialQuery || "");
             setResults(res);
         } catch (e) {
             console.error(e);
             setResults([]);
         } finally {
             setLoading(false);
         }
     };

     performSearch();
     setQuery(initialQuery || "");
     setSelectedYears([]); // Reset filters when context changes
  }, [initialQuery, initialType]);

  // Debounce search while typing (only if query differs from initialQuery)
  useEffect(() => {
    if (query === initialQuery) return;

    const timer = setTimeout(async () => {
      if (query.trim().length >= 2 || query.trim().length === 0) {
        setLoading(true);
        try {
          const res = await globalSearch(query);
          setResults(res);
        } catch (e) {
          console.error(e);
          setResults([]);
        } finally {
          setLoading(false);
        }
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [query, initialQuery]);

  const journalResults = useMemo(() => results?.filter(r => r.type === 'journal') || [], [results]);
  const articleResults = useMemo(() => results?.filter(r => r.type === 'article') || [], [results]);
  
  const yearsWithCounts = useMemo(() => {
    const counts: Record<number, number> = {};
    const baseResults = searchType === 'journals' ? journalResults : articleResults;
    
    baseResults.forEach(r => {
      const dateRaw = r.datePublished;
      if (dateRaw) {
        try {
          const d = typeof dateRaw === 'string' ? new Date(dateRaw) : dateRaw;
          if (!isNaN(d.getTime())) {
            const year = d.getFullYear();
            counts[year] = (counts[year] || 0) + 1;
          }
        } catch (e) {
          console.error("Error parsing date:", dateRaw, e);
        }
      }
    });
    
    return Object.entries(counts)
      .map(([year, count]) => ({ year: parseInt(year), count }))
      .sort((a, b) => b.year - a.year);
  }, [journalResults, articleResults, searchType]);

  const filteredJournalResults = useMemo(() => {
    let res = journalResults;
    if (selectedYears.length > 0) {
      res = res.filter(r => {
        if (!r.datePublished) return false;
        const d = typeof r.datePublished === 'string' ? new Date(r.datePublished) : r.datePublished;
        return selectedYears.includes(d.getFullYear());
      });
    }
    if (selectedSubjects.length > 0) {
      res = res.filter(r => r.subjects?.some(s => selectedSubjects.includes(s)));
    }

    // Sort
    if (sortBy === "Title (A-Z)") {
        res = [...res].sort((a, b) => a.title.localeCompare(b.title));
    } else if (sortBy === "Added to  (newest first)") {
        res = [...res].sort((a, b) => {
            const da = a.datePublished ? new Date(a.datePublished).getTime() : 0;
            const db = b.datePublished ? new Date(b.datePublished).getTime() : 0;
            return db - da;
        });
    }

    return res;
  }, [journalResults, selectedYears, selectedSubjects, sortBy]);

  const filteredArticleResults = useMemo(() => {
    let res = articleResults;
    if (selectedYears.length > 0) {
      res = res.filter(r => {
        if (!r.datePublished) return false;
        const d = typeof r.datePublished === 'string' ? new Date(r.datePublished) : r.datePublished;
        return selectedYears.includes(d.getFullYear());
      });
    }
    if (selectedSubjects.length > 0) {
       res = res.filter(r => r.subjects?.some(s => selectedSubjects.includes(s)));
    }
    if (selectedJournalNames.length > 0) {
       res = res.filter(r => r.journalName && selectedJournalNames.includes(r.journalName));
    }

    // Sort
    if (sortBy === "Title (A-Z)") {
        res = [...res].sort((a, b) => a.title.localeCompare(b.title));
    } else if (sortBy === "Added to  (newest first)") {
        res = [...res].sort((a, b) => {
            const da = a.datePublished ? new Date(a.datePublished).getTime() : 0;
            const db = b.datePublished ? new Date(b.datePublished).getTime() : 0;
            return db - da;
        });
    }

    return res;
  }, [articleResults, selectedYears, selectedSubjects, selectedJournalNames, sortBy]);

  const pagedJournalResults = useMemo(() => {
    const start = (currentPage - 1) * resultsPerPage;
    return filteredJournalResults.slice(start, start + resultsPerPage);
  }, [filteredJournalResults, currentPage, resultsPerPage]);

  const pagedArticleResults = useMemo(() => {
    const start = (currentPage - 1) * resultsPerPage;
    return filteredArticleResults.slice(start, start + resultsPerPage);
  }, [filteredArticleResults, currentPage, resultsPerPage]);

  const totalPages = useMemo(() => {
    const total = searchType === 'journals' ? filteredJournalResults.length : filteredArticleResults.length;
    return Math.max(1, Math.ceil(total / resultsPerPage));
  }, [filteredJournalResults.length, filteredArticleResults.length, searchType, resultsPerPage]);

  const dynamicSubjects = useMemo(() => {
    const counts: Record<string, number> = {};
    const baseResults = searchType === 'journals' ? journalResults : articleResults;
    
    baseResults.forEach(r => {
      r.subjects?.forEach(s => {
        counts[s] = (counts[s] || 0) + 1;
      });
    });
    
    return Object.entries(counts)
      .map(([name, count]) => ({ name, count }))
      .filter(({ name }) => name.toLowerCase().includes(subjectQuery.toLowerCase()))
      .sort((a, b) => b.count - a.count);
  }, [journalResults, articleResults, searchType, subjectQuery]);
  
  const dynamicJournals = useMemo(() => {
    if (searchType !== 'articles') return [];
    const counts: Record<string, number> = {};
    
    articleResults.forEach(r => {
      if (r.journalName) {
        counts[r.journalName] = (counts[r.journalName] || 0) + 1;
      }
    });
    
    return Object.entries(counts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
  }, [articleResults, searchType]);


  const clearAllFilters = () => {
      setSelectedYears([]);
      setSelectedSubjects([]);
      setSelectedJournalNames([]);
      setWithoutFees(false);
      setAuthorRetainsRights(false);
      setCurrentPage(1);
  };

  const toggleYear = (year: number) => {
      setSelectedYears(prev => 
          prev.includes(year) ? prev.filter(y => y !== year) : [...prev, year]
      );
      setCurrentPage(1);
  };

  const toggleSubject = (subject: string) => {
      setSelectedSubjects(prev => 
          prev.includes(subject) ? prev.filter(s => s !== subject) : [...prev, subject]
      );
      setCurrentPage(1);
  };

  const toggleJournal = (name: string) => {
      setSelectedJournalNames(prev => 
          prev.includes(name) ? prev.filter(n => n !== name) : [...prev, name]
      );
      setCurrentPage(1);
  };

  const hasPerformedSearch = results !== null;
  const noResults = hasPerformedSearch && (searchType === 'journals' ? filteredJournalResults.length === 0 : filteredArticleResults.length === 0);

  const handleDetailedSearch = () => {
      setIsNavigating(true);
      window.location.href = `/search/${searchType}?q=${encodeURIComponent(query)}`;
  };

  return (
     <div className="min-h-screen bg-white relative">
        {/* Top Premium Loading Progress Bar */}
        {(loading || isNavigating) && (
            <div className="fixed top-0 left-0 right-0 h-1 z-[999] bg-slate-100 overflow-hidden">
                <div 
                    className="h-full bg-slate-900 animate-shimmer"
                    style={{ backgroundColor: primaryColor }}
                />
            </div>
        )}

        <style jsx global>{`
            @keyframes shimmer-bar {
                0% { transform: translateX(-100%); width: 20%; }
                50% { width: 40%; }
                100% { transform: translateX(500%); width: 20%; }
            }
            .animate-shimmer {
                animation: shimmer-bar 1.5s infinite ease-in-out;
            }
        `}</style>

        <div className="relative py-12 px-6 border-b border-slate-300 overflow-hidden min-h-[220px] flex items-center">
             <div className="absolute inset-0 opacity-10 pointer-events-none">
                 <div className="absolute inset-0 bg-[#e9e9e9]" />
                 <div className="w-full h-full" style={{ 
                    backgroundImage: 'repeating-linear-gradient(90deg, #000 0px, #000 2px, transparent 2px, transparent 40px)',
                    backgroundSize: '40px 100%'
                 }} />
             </div>

             <div className="max-w-7xl mx-auto w-full relative z-10">
                 <div className="flex items-center gap-4 mb-2">
                     <span className="text-[10px] font-black uppercase tracking-[0.2em] text-[#8e441c]">SEARCH</span>
                 </div>
                 <div className="flex flex-col md:flex-row items-baseline gap-6 mb-6">
                     <h1 className="text-4xl font-serif font-bold text-slate-900 flex items-center gap-2">
                         {searchType === 'journals' ? 'Journals' : 'Articles'} <span className="text-slate-400 text-2xl font-normal">(?)</span>
                     </h1>
                 </div>

                 <div className="flex flex-col md:flex-row items-stretch gap-0 max-w-5xl shadow-sm">
                    <div className="flex-1 flex border border-slate-900 bg-white">
                        <input 
                            type="text" 
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleDetailedSearch()}
                            className="flex-1 px-4 py-3 text-base font-normal text-slate-900 outline-none placeholder:text-slate-400"
                            placeholder="Search keywords, titles, subjects..."
                        />
                        <div className="relative flex items-center">
                            <select 
                                value={searchField}
                                onChange={(e) => setSearchField(e.target.value)}
                                className="h-full bg-white border-l border-slate-900 px-4 pr-10 appearance-none text-sm text-slate-700 outline-none cursor-pointer"
                            >
                                {SEARCH_FIELDS.map(field => (
                                    <option key={field} value={field}>{field}</option>
                                ))}
                            </select>
                            <ChevronDown className="absolute right-3 w-4 h-4 pointer-events-none text-slate-500" />
                        </div>
                    </div>
                    <button 
                        onClick={handleDetailedSearch}
                        disabled={isNavigating}
                        className="px-6 bg-[#d6d6d6] hover:bg-slate-300 text-slate-900 border-y border-r border-slate-900 flex items-center justify-center transition-colors disabled:opacity-50"
                    >
                        {isNavigating ? <Loader2 className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5 stroke-[2.5px]" />}
                    </button>
                 </div>

                 <div className="flex gap-6 mt-6">
                     <Link 
                         href={`/search/journals?q=${encodeURIComponent(query)}`}
                         className={`text-xs font-black uppercase tracking-[0.2em] pb-1 border-b-2 transition-colors ${searchType === 'journals' ? 'text-slate-900 border-slate-900' : 'text-slate-400 border-transparent hover:text-slate-600'}`}
                         onClick={() => setIsNavigating(true)}
                     >
                         Journals
                     </Link>
                     <Link 
                         href={`/search/articles?q=${encodeURIComponent(query)}`}
                         className={`text-xs font-black uppercase tracking-[0.2em] pb-1 border-b-2 transition-colors ${searchType === 'articles' ? 'text-slate-900 border-slate-900' : 'text-slate-400 border-transparent hover:text-slate-600'}`}
                         onClick={() => setIsNavigating(true)}
                     >
                         Articles
                     </Link>
                 </div>
             </div>
        </div>

        <div className="max-w-7xl mx-auto px-6 py-8">

            <div className="grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-12">
                <aside className="space-y-10">
                    <div>
                        <h2 className="text-3xl font-sans font-light text-slate-800 mb-2">
                           {(results !== null 
                             ? (searchType === 'journals' ? filteredJournalResults.length : filteredArticleResults.length)
                             : (searchType === 'journals' ? stats.journals : stats.articleRecords)
                           ).toLocaleString()} indexed {searchType}
                        </h2>
                        <div className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-[#8e441c] py-2 border-b border-slate-100 mb-6 font-sans">
                            <Filter className="w-4 h-4" /> Refine search results
                        </div>

                        <div className="space-y-4 mb-8">
                            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">SEE {searchType.toUpperCase()}...</span>
                            <div className="space-y-3">
                                <label className="flex items-center gap-3 cursor-pointer group">
                                    <input 
                                        type="checkbox" 
                                        checked={withoutFees}
                                        onChange={(e) => setWithoutFees(e.target.checked)}
                                        className="w-4 h-4 border-slate-300 rounded-none checked:bg-slate-900" 
                                    />
                                    <span className="text-sm text-slate-700">Without fees</span>
                                </label>
                                <label className="flex items-center gap-3 cursor-pointer group">
                                    <input 
                                        type="checkbox" 
                                        checked={authorRetainsRights}
                                        onChange={(e) => setAuthorRetainsRights(e.target.checked)}
                                        className="w-4 h-4 border-slate-300 rounded-none checked:bg-slate-900" 
                                    />
                                    <span className="text-sm text-slate-700">Author retains all rights</span>
                                </label>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <button className="flex items-center justify-between w-full text-[10px] font-black uppercase tracking-[0.2em] text-slate-900">
                            SUBJECTS <ChevronDown className="w-4 h-4" />
                        </button>
                        <div className="relative">
                            <input 
                                type="text" 
                                placeholder="Search indexed subjects" 
                                value={subjectQuery}
                                onChange={(e) => setSubjectQuery(e.target.value)}
                                className="w-full border border-slate-300 px-3 py-2 text-sm rounded-none focus:border-slate-500 outline-none pr-10" 
                            />
                            <Search className="absolute right-3 top-2.5 w-4 h-4 text-slate-400" />
                        </div>
                        <div className="space-y-3 pt-2 max-h-80 overflow-y-auto pr-4 custom-scrollbar">
                           {dynamicSubjects.length > 0 ? (
                               dynamicSubjects.map((sub, i) => (
                                  <label key={i} className="flex items-start gap-3 cursor-pointer group">
                                      <div className="flex items-center gap-3 w-full justify-between">
                                          <div className="flex items-center gap-3">
                                              <input 
                                                type="checkbox" 
                                                checked={selectedSubjects.includes(sub.name)}
                                                onChange={() => toggleSubject(sub.name)}
                                                className="mt-1 w-4 h-4 border-slate-300 rounded-none checked:bg-slate-900" 
                                              />
                                              <span className="text-sm text-slate-600 group-hover:text-slate-900 leading-tight">{sub.name}</span>
                                          </div>
                                          <span className="text-xs text-slate-400">({sub.count})</span>
                                      </div>
                                  </label>
                               ))
                           ) : (
                               <div className="text-xs text-slate-400 italic">No matching subjects</div>
                           )}
                        </div>
                    </div>

                    {searchType === 'articles' && (
                        <div className="space-y-4 pt-4 border-t border-slate-100">
                            <button className="flex items-center justify-between w-full text-[10px] font-black uppercase tracking-[0.2em] text-slate-900">
                                JOURNALS <ChevronDown className="w-4 h-4" />
                            </button>
                            <div className="space-y-3 pt-2">
                                {dynamicJournals.length > 0 ? (
                                    dynamicJournals.map((j, i) => (
                                        <label key={i} className="flex items-start gap-3 cursor-pointer group">
                                            <div className="flex items-center justify-between w-full">
                                                <div className="flex items-center gap-3">
                                                    <input 
                                                        type="checkbox" 
                                                        checked={selectedJournalNames.includes(j.name)}
                                                        onChange={() => toggleJournal(j.name)}
                                                        className="mt-1 w-4 h-4 border-slate-300 rounded-none checked:bg-slate-900" 
                                                    />
                                                    <span className="text-sm text-slate-600 group-hover:text-slate-900 flex-1">{j.name}</span>
                                                </div>
                                                <span className="text-xs text-slate-400">({j.count})</span>
                                            </div>
                                        </label>
                                    ))
                                ) : (
                                    <div className="text-xs text-slate-400 italic">No journals available</div>
                                )}
                            </div>
                        </div>
                    )}

                    <div className="space-y-4 pt-4 border-t border-slate-100">
                        <button className="flex items-center justify-between w-full text-[10px] font-black uppercase tracking-[0.2em] text-slate-900">
                            YEAR OF PUBLICATION <ChevronDown className="w-4 h-4" />
                        </button>
                        <div className="space-y-3 pt-2">
                           {yearsWithCounts.length > 0 ? (
                               yearsWithCounts.map(({ year, count }) => (
                                  <label key={year} className="flex items-center justify-between group cursor-pointer">
                                      <div className="flex items-center gap-3">
                                          <input 
                                              type="checkbox" 
                                              checked={selectedYears.includes(year)}
                                              onChange={() => toggleYear(year)}
                                              className="w-4 h-4 border-slate-300 rounded-none checked:bg-slate-900" 
                                          />
                                          <span className="text-sm text-slate-600 group-hover:text-slate-900">{year}</span>
                                      </div>
                                      <span className="text-xs text-slate-400">({count})</span>
                                  </label>
                               ))
                           ) : (
                               <div className="text-xs text-slate-400 italic">No year data available</div>
                           )}
                        </div>
                    </div>
                </aside>

                <main>
                    {/* Active Filter Pills */}
                    {(selectedSubjects.length > 0 || selectedYears.length > 0 || selectedJournalNames.length > 0 || withoutFees || authorRetainsRights) && (
                        <div className="flex flex-wrap gap-2 mb-8">
                            {selectedSubjects.map(sub => (
                                <button 
                                    key={sub}
                                    onClick={() => toggleSubject(sub)}
                                    className="bg-[#2d2d2d] text-white px-4 py-2 rounded-full text-sm font-bold flex items-center gap-2 hover:bg-black transition-colors"
                                >
                                    Subject: {sub} <span className="text-xs opacity-60">✕</span>
                                </button>
                            ))}
                            {selectedYears.map(year => (
                                <button 
                                    key={year}
                                    onClick={() => toggleYear(year)}
                                    className="bg-[#2d2d2d] text-white px-4 py-2 rounded-full text-sm font-bold flex items-center gap-2 hover:bg-black transition-colors"
                                >
                                    Year: {year} <span className="text-xs opacity-60">✕</span>
                                </button>
                            ))}
                            {selectedJournalNames.map(name => (
                                <button 
                                    key={name}
                                    onClick={() => toggleJournal(name)}
                                    className="bg-[#2d2d2d] text-white px-4 py-2 rounded-full text-sm font-bold flex items-center gap-2 hover:bg-black transition-colors"
                                >
                                    Journal: {name} <span className="text-xs opacity-60">✕</span>
                                </button>
                            ))}
                            {withoutFees && (
                                <button 
                                    onClick={() => setWithoutFees(false)}
                                    className="bg-[#2d2d2d] text-white px-4 py-2 rounded-full text-sm font-bold flex items-center gap-2 hover:bg-black transition-colors"
                                >
                                    Without fees <span className="text-xs opacity-60">✕</span>
                                </button>
                            )}
                            {authorRetainsRights && (
                                <button 
                                    onClick={() => setAuthorRetainsRights(false)}
                                    className="bg-[#2d2d2d] text-white px-4 py-2 rounded-full text-sm font-bold flex items-center gap-2 hover:bg-black transition-colors"
                                >
                                    Author retains rights <span className="text-xs opacity-60">✕</span>
                                </button>
                            )}
                            <button 
                                onClick={clearAllFilters}
                                className="bg-[#4a4a4a] text-white px-4 py-2 rounded-full text-sm font-bold flex items-center gap-2 hover:bg-black transition-colors"
                            >
                                CLEAR ALL <span className="text-xs opacity-60">✕</span>
                            </button>
                        </div>
                    )}

                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
                        <div className="flex items-center gap-4">
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Sort by</label>
                            <div className="relative min-w-[240px]">
                                <select 
                                    value={sortBy}
                                    onChange={(e) => {
                                        setSortBy(e.target.value);
                                        setCurrentPage(1);
                                    }}
                                    className="w-full border border-slate-800 py-2 px-4 appearance-none bg-white text-sm outline-none cursor-pointer"
                                >
                                    <option>Added to  (newest first)</option>
                                    <option>Title (A-Z)</option>
                                    <option>Relevance</option>
                                </select>
                                <ChevronDown className="absolute right-3 top-2.5 w-4 h-4 pointer-events-none" />
                            </div>
                        </div>

                        <div className="flex items-center gap-4">
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Results per page</label>
                            <div className="relative min-w-[80px]">
                                <select 
                                    value={resultsPerPage}
                                    onChange={(e) => {
                                        setResultsPerPage(Number(e.target.value));
                                        setCurrentPage(1);
                                    }}
                                    className="w-full border border-slate-800 py-2 px-4 appearance-none bg-white text-sm outline-none cursor-pointer"
                                >
                                    <option value={10}>10</option>
                                    <option value={20}>20</option>
                                    <option value={50}>50</option>
                                    <option value={100}>100</option>
                                </select>
                                <ChevronDown className="absolute right-3 top-2.5 w-4 h-4 pointer-events-none" />
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center justify-between mb-8 border-b border-slate-100 pb-4">
                        <div className="flex gap-4 text-sm text-slate-400 font-serif italic">
                            <button 
                                onClick={() => setCurrentPage(1)}
                                disabled={currentPage === 1}
                                className={`hover:text-slate-900 ${currentPage === 1 ? 'opacity-30 cursor-not-allowed' : 'cursor-pointer'}`}
                            >
                                « First
                            </button>
                            <button 
                                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                                disabled={currentPage === 1}
                                className={`hover:text-slate-900 ${currentPage === 1 ? 'opacity-30 cursor-not-allowed' : 'cursor-pointer'}`}
                            >
                                ‹ Prev
                            </button>
                        </div>
                        <div className="text-sm font-bold text-slate-800">
                            Page {currentPage} of {totalPages}
                        </div>
                        <div className="flex gap-4 text-sm font-bold" style={{ color: primaryColor }}>
                            <button 
                                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                                disabled={currentPage === totalPages}
                                className={`hover:opacity-70 transition-opacity ${currentPage === totalPages ? 'opacity-30 cursor-not-allowed' : 'cursor-pointer'}`}
                            >
                                Next ›
                            </button>
                        </div>
                    </div>

                    {loading ? (
                        <div className="space-y-6 animate-in fade-in duration-500">
                            {[1, 2, 3].map((i) => (
                                <div key={i} className="bg-[#fcfcfc] border border-slate-200 p-8 shadow-sm relative overflow-hidden">
                                    {/* Shimmer Effect */}
                                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent -translate-x-full animate-[shimmer-card_2s_infinite]" />
                                    
                                    <div className="flex flex-col lg:flex-row gap-8">
                                        <div className="flex-1 space-y-4">
                                            <div className="h-3 w-32 bg-slate-100 rounded" />
                                            <div className="h-8 w-3/4 bg-slate-100 rounded" />
                                            <div className="h-4 w-1/2 bg-slate-100 rounded" />
                                            <div className="pt-4 space-y-3">
                                                <div className="h-3 w-full bg-slate-50 rounded" />
                                                <div className="h-3 w-2/3 bg-slate-50 rounded" />
                                            </div>
                                        </div>
                                        <div className="lg:w-64 space-y-3">
                                            <div className="h-4 w-full bg-slate-50 rounded" />
                                            <div className="h-4 w-full bg-slate-50 rounded" />
                                            <div className="h-4 w-3/4 bg-slate-50 rounded" />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="space-y-6">
                             {searchType === 'journals' ? (
                                pagedJournalResults.length > 0 ? (
                                    pagedJournalResults.map(journalResult => {
                                        const fullJournal = journals.find(j => j.id === journalResult.id);
                                        if (!fullJournal) return null;
                                        return (
                                            <DetailedJournalCard 
                                                key={fullJournal.id} 
                                                journal={fullJournal} 
                                                primaryColor={primaryColor} 
                                                rootDomain={rootDomain}
                                                subjects={journalResult.subjects}
                                            />
                                        );
                                    })
                                ) : (
                                    <div className="text-center py-20 bg-slate-50 border border-dashed border-slate-300">
                                        <p className="font-serif italic text-slate-500">
                                            {noResults ? "No journals found matching your criteria." : "Enter a query to search Journals."}
                                        </p>
                                    </div>
                                )
                            ) : (
                                pagedArticleResults.length > 0 ? (
                                    pagedArticleResults.map((article) => (
                                        <DetailedArticleCard key={article.id} article={article} />
                                    ))
                                ) : (
                                    <div className="text-center py-20 bg-slate-50 border border-dashed border-slate-300">
                                        <p className="font-serif italic text-slate-500">
                                            {noResults ? "No articles found matching your criteria." : `Enter a query to search over ${stats.articleRecords.toLocaleString()} articles.`}
                                        </p>
                                    </div>
                                )
                            )}
                        </div>
                    )}
                </main>
            </div>
        </div>

        <style jsx global>{`
           @keyframes shimmer-card {
               100% { transform: translateX(100%); }
           }
        `}</style>
     </div>
  );
}

function DetailedArticleCard({ article }: { article: SearchResult }) {
    return (
        <article className="bg-[#fcfcfc] border border-slate-200 p-8 shadow-sm hover:shadow-md transition-shadow group">
            <div className="flex flex-col lg:flex-row gap-8">
                <div className="flex-1 space-y-4">
                    <div className="text-[10px] font-black uppercase tracking-[0.15em] text-[#8e441c]">
                        {article.journalName} {article.datePublished && `(${new Date(article.datePublished).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }).toUpperCase()})`}
                    </div>
                    <h3 className="text-xl font-serif font-bold text-slate-900 group-hover:text-[#007ab2] transition-colors leading-snug">
                        <a href={article.url}>{article.title}</a>
                    </h3>
                    <div className="text-sm text-slate-700 font-sans italic">
                        {article.authors}
                    </div>
                    
                    <div className="pt-4 space-y-3">
                        {article.keywords && article.keywords.length > 0 && (
                            <div className="flex items-start gap-2">
                                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 mt-1">Article keywords</span>
                                <span className="text-sm text-slate-600 leading-relaxed">{article.keywords.join(', ')}</span>
                            </div>
                        )}
                        <button className="text-sm font-serif font-bold text-slate-900 flex items-center gap-1 hover:underline">
                            Abstract+
                        </button>
                    </div>
                </div>

                <div className="lg:w-64 border-t lg:border-t-0 lg:border-l border-slate-100 pt-6 lg:pt-0 lg:pl-8 flex flex-col gap-2">
                    <a href={article.url} className="flex items-center gap-2 group text-sm text-slate-600 hover:text-slate-900">
                        <span className="underline group-hover:no-underline">Read online</span>
                        <ExternalLink className="w-3 h-3 text-slate-400" />
                    </a>
                    <button className="flex items-center gap-2 group text-sm text-slate-600 hover:text-slate-900">
                        <span className="underline group-hover:no-underline">Export citation (RIS)</span>
                        <Share2 className="w-3 h-3 text-slate-400" />
                    </button>
                    <a href="#" className="text-sm text-slate-600 hover:text-slate-900 underline hover:no-underline">
                        About the journal
                    </a>
                    <div className="text-sm text-slate-500 mt-2 font-serif italic text-slate-500 italic">
                        Published by <span className="font-sans font-bold not-italic">{article.publisher || 'Wiley'}</span>
                    </div>
                </div>
            </div>
        </article>
    );
}

function DetailedJournalCard({ journal, primaryColor, rootDomain, subjects }: { journal: Journal, primaryColor: string, rootDomain: string, subjects?: string[] }) {
    const protocol = typeof window !== 'undefined' && window.location.protocol === 'https:' ? 'https' : 'http';
    const url = journal.url || (journal.subdomain ? `${protocol}://${journal.subdomain}.${rootDomain}` : '#');
    const journalData = journal as Journal & { createdAt?: Date };
    const dateAddedString = journalData.createdAt ? new Date(journalData.createdAt).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' }) : "31 Jan 2026"; 

    return (
        <article className="bg-[#fcfcfc] border border-slate-200 p-8 shadow-sm hover:shadow-md transition-shadow group">
             <div className="flex flex-col lg:flex-row gap-8">
                <div className="flex-1 space-y-6">
                    <div>
                        <h3 className="text-2xl font-bold font-serif text-slate-900 mb-2 leading-tight">
                            <a href={url} className="hover:text-[#007ab2] transition-colors flex items-center gap-3">
                                {journal.name}
                                <LinkIcon className="w-4 h-4 text-slate-300" />
                            </a>
                        </h3>
                        <div className="text-sm text-slate-600 italic font-serif leading-relaxed">
                            {journal.description || "No description available"}
                        </div>
                    </div>

                    <div className="space-y-2">
                        <div className="text-sm">
                            <span className="font-black uppercase tracking-widest text-[9px] text-slate-400 mr-2">PUBLISHED BY</span> 
                            <span className="text-slate-700 font-bold">{journal.publisher || "Sciforce Publishing"}</span> 
                            <span className="mx-2 text-slate-300">IN</span> 
                            <span className="text-slate-700 font-bold">{journal.country || "International"}</span>
                        </div>
                        <div className="text-sm">
                             <span className="font-black uppercase tracking-widest text-[9px] text-slate-400 mr-2">ACCEPTANCE</span> 
                             <span className="text-slate-700">English, Spanish, Portuguese</span>
                        </div>
                    </div>

                    {subjects && subjects.length > 0 && (
                        <div>
                            <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-900 mb-2">JOURNAL SUBJECTS</h4>
                            <p className="text-sm text-slate-600 leading-relaxed">
                                {subjects.join(': ')}
                            </p>
                        </div>
                    )}
                </div>

                <div className="lg:w-64 border-t lg:border-t-0 lg:border-l border-slate-100 pt-6 lg:pt-0 lg:pl-8 flex flex-col gap-4">
                    <div className="text-[11px] text-slate-500 font-serif italic text-slate-500 italic">
                        Added on {dateAddedString}
                    </div>
                    
                    <div>
                        <a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-sm font-bold underline hover:no-underline" style={{ color: primaryColor }}>
                            Website <ExternalLink className="w-3 h-3" />
                        </a>
                    </div>

                    <div className="space-y-1">
                        <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
                            {journal.issn ? `ISSN: ${journal.issn}` : "Open Access Journal"}
                        </div>
                        <div className="text-xs text-slate-500">
                            No charges for authors
                        </div>
                    </div>

                    <div className="pt-2">
                        <span className="block text-xs font-bold underline mb-2 text-slate-700">Author retains all rights</span>
                        <div className="inline-block border border-slate-300 px-2 py-0.5 text-[9px] font-black uppercase tracking-widest text-slate-600">CC BY</div>
                    </div>
                </div>
             </div>
        </article>
    );
}
