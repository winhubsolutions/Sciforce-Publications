"use client";

import { useState } from "react";
import { Journal } from "@prisma/client";
import JournalCard from "./JournalCard";
import { ChevronDown } from "lucide-react";
import { PlatformStats } from "@/app/actions/stats-actions";

interface GlobalSearchProps {
  journals: Journal[];
  primaryColor: string;
  rootDomain: string;
  stats: PlatformStats;
}

const SEARCH_FIELDS = [
  "In all fields",
  "Title",
  "ISSN",
  "Subject",
  "Publisher",
  "Country of publisher"
];

export default function GlobalSearch({ journals, primaryColor, rootDomain, stats }: GlobalSearchProps) {
  const [query, setQuery] = useState("");
  const [searchField, setSearchField] = useState(SEARCH_FIELDS[0]);
  const [searchType, setSearchType] = useState<'journals' | 'articles'>('journals');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isSearching, setIsSearching] = useState(false);

  // Handle search submission
  const handleSearch = () => {
      if(query.trim().length > 0) {
          setIsSearching(true);
          const path = searchType === 'journals' ? '/search/journals' : '/search/articles';
          window.location.href = `${path}?q=${encodeURIComponent(query)}`;
      }
  };

  // Debounce search - ONLY for preview if needed, or we can disable it and just rely on redirect.
  // The user likely wants the "Landing" search to basically just act as an input that takes you to the detailed page.
  /*
  useEffect(() => {
    // ... disable auto search on landing for now if we prefer redirect
  }, [query]);
  */

  return (
    <div className="relative">
      
      <div className="space-y-16 relative z-10">
        
        {/* Search Header Section */}
        <div className="text-center max-w-5xl mx-auto space-y-12">
          {/* ... */}

          <div className="space-y-4 text-left md:text-center">
              <h2 className="text-xs font-black uppercase tracking-[0.2em]" style={{ color: primaryColor }}>Directory of Open Access Journals</h2>
              <h1 className="text-4xl md:text-5xl font-serif font-bold text-slate-900 tracking-tight">
                  Find open access journals & articles.
              </h1>
          </div>

          {/* Search Box Container */}
          <div className="max-w-4xl mx-auto text-left">
              
              {/* Radio Toggles */}
              <div className="flex gap-8 mb-4 items-center">
                  <label className="flex items-center gap-2 cursor-pointer group">
                       <span 
                         className="flex items-center justify-center w-5 h-5 rounded-full border border-slate-400 group-hover:border-current transition-colors"
                         style={{ 
                            borderColor: searchType === 'journals' ? primaryColor : undefined,
                            color: primaryColor 
                         }}
                       >
                          {searchType === 'journals' && <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: primaryColor }} />}
                       </span>
                      <input 
                          type="radio" 
                          name="searchType" 
                          className="hidden" 
                          checked={searchType === 'journals'} 
                          onChange={() => setSearchType('journals')}
                      />
                      <span className={`text-base font-medium`} style={{ color: searchType === 'journals' ? primaryColor : '#475569', fontWeight: searchType === 'journals' ? 'bold' : 'normal' }}>Journals</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer group">
                      <span 
                         className="flex items-center justify-center w-5 h-5 rounded-full border border-slate-400 group-hover:border-current transition-colors"
                         style={{ 
                            borderColor: searchType === 'articles' ? primaryColor : undefined,
                            color: primaryColor 
                         }}
                       >
                          {searchType === 'articles' && <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: primaryColor }} />}
                       </span>
                      <input 
                          type="radio" 
                          name="searchType" 
                          className="hidden" 
                          checked={searchType === 'articles'} 
                          onChange={() => setSearchType('articles')}
                      />
                      <span className={`text-base font-medium`} style={{ color: searchType === 'articles' ? primaryColor : '#475569', fontWeight: searchType === 'articles' ? 'bold' : 'normal' }}>Articles</span>
                  </label>
              </div>

              {/* Input Group */}
              <div className="flex flex-col md:flex-row shadow-sm border border-slate-800 h-auto md:h-14 relative bg-white">
                     <input 
                        type="text" 
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                        className="flex-1 px-4 py-3 md:py-0 text-base font-normal text-slate-900 outline-none placeholder:text-slate-400"
                     />
                     
                     {/* Divider */}
                     <div className="hidden md:block w-[1px] bg-slate-800 my-0"></div>

                     {/* Dropdown Trigger */}
                     <div className="relative min-w-[180px] border-t md:border-t-0 md:border-l border-slate-800 md:border-none">
                         <button 
                            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                            className="w-full h-full px-4 py-3 md:py-0 flex items-center justify-between text-sm font-normal text-slate-700 hover:bg-slate-50 transition-colors"
                         >
                             {searchField}
                             <ChevronDown className="w-4 h-4 text-slate-500" />
                         </button>

                         {/* Dropdown Menu */}
                         {isDropdownOpen && (
                            <>
                               <div className="fixed inset-0 z-10" onClick={() => setIsDropdownOpen(false)} />
                               <div className="absolute top-full right-0 left-0 mt-[1px] bg-white border border-slate-800 shadow-xl z-20 py-1">
                                   {SEARCH_FIELDS.map((field) => (
                                       <button
                                           key={field}
                                           onClick={() => { setSearchField(field); setIsDropdownOpen(false); }}
                                           className={`w-full text-left px-4 py-2 text-sm transition-colors ${field === searchField ? 'bg-slate-100 font-bold' : 'text-slate-700'}`}
                                           style={{ 
                                               color: field === searchField ? undefined : undefined,
                                            }}
                                            onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = primaryColor; e.currentTarget.style.color = '#fff'; }}
                                            onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = field === searchField ? '#f1f5f9' : 'transparent'; e.currentTarget.style.color = field === searchField ? '#334155' : '#334155'; }}
                                       >
                                           {field}
                                       </button>
                                   ))}
                               </div>
                            </>
                         )}
                     </div>

                     {/* Search Button */}
                      <button 
                        onClick={handleSearch}
                        disabled={isSearching}
                        className="text-white font-bold px-8 py-3 md:py-0 text-sm uppercase tracking-wider transition-opacity hover:opacity-90 flex items-center justify-center gap-2 border-t md:border-t-0 md:border-l border-slate-800 disabled:opacity-70"
                        style={{ backgroundColor: primaryColor }}
                      >
                         {isSearching ? (
                            <div className="flex items-center gap-2">
                                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                LOADING...
                            </div>
                         ) : (
                            "SEARCH"
                         )}
                    </button>
                </div>
            </div>

          {/* Stats Row */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 pt-8 text-left max-w-6xl mx-auto">
               <StatItem label="Languages" value={stats.languages} primaryColor={primaryColor} />
               <StatItem label="Countries Represented" value={stats.countries} hasBorder primaryColor={primaryColor} />
               <StatItem label="Journals Without Fees" value={stats.journalsWithoutFees} hasBorder primaryColor={primaryColor} />
               <StatItem label="Journals" value={stats.journals} hasBorder highlighted primaryColor={primaryColor} />
               <StatItem label="Article Records" value={stats.articleRecords} hasBorder highlighted primaryColor={primaryColor} />
          </div>
        </div>

        {/* Default Browse Grid (When no query) */}
        {!query && (
           <div className="pt-8 max-w-7xl mx-auto px-6 pb-16">
              <h3 className="text-center text-sm font-black text-slate-400 uppercase tracking-[0.2em] mb-8">Recently Added Journals</h3>
               <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                   {journals.slice(0, 6).map(j => (
                       <JournalCard key={j.id} journal={j} primaryColor={primaryColor} rootDomain={rootDomain} />
                   ))}
               </div>
           </div>
        )}
      </div>
    </div>
  );
}

function StatItem({ label, value, hasBorder, primaryColor }: { label: string, value: number, highlighted?: boolean, hasBorder?: boolean, primaryColor: string }) {
    return (
        <div 
          className="text-left group cursor-default px-6"
          style={{ 
             borderLeft: hasBorder ? `2px solid ${primaryColor}` : 'none',
          }}
        >
            <div className={`text-3xl font-serif font-bold mb-1 transition-colors text-slate-800`}>
                {value.toLocaleString()}
            </div>
            <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest leading-relaxed max-w-[100px]">{label}</div>
        </div>
    )
}
