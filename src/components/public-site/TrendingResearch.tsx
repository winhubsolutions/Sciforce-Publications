
"use client";

import Link from "next/link";
import { TrendingUp, Clock, BookOpen } from "lucide-react";
import { getRootDomain } from "@/lib/domain-utils";

interface ArticleWithMetadata {
  id: string;
  title: string;
  datePublished: Date | string | null;
  views: number;
  author: {
    fullName: string;
    affiliation?: string | null;
  };
  journal: {
    name: string;
    subdomain: string;
  };
}

interface TrendingResearchProps {
  articles: ArticleWithMetadata[];
  primaryColor: string;
}

export default function TrendingResearch({ articles, primaryColor }: TrendingResearchProps) {
  const rootDomain = getRootDomain();
  const protocol = typeof window !== 'undefined' && window.location.protocol === 'https:' ? 'https' : 'http';

  const formatDate = (date: Date | string | null) => {
    if (!date) return "Recent";
    try {
      return new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'short' });
    } catch {
      return "Recent";
    }
  };

  return (
    <div className="bg-white rounded-3xl p-10 shadow-[0_20px_50px_rgba(0,0,0,0.03)] border border-slate-100 mb-16">
      <div className="flex justify-between items-center mb-10">
        <div className="space-y-1 text-left">
           <h2 className="text-[10px] font-black uppercase tracking-[0.25em]" style={{ color: primaryColor }}>Global Discovery</h2>
           <h3 className="text-2xl font-serif font-black text-slate-900 tracking-tight">Trending Scientific Research</h3>
        </div>
        <TrendingUp className="w-8 h-8 opacity-10" style={{ color: primaryColor }} />
      </div>

      <div className="space-y-0 divide-y divide-slate-100">
        {articles.map((article, i) => {
          const articleUrl = `${protocol}://${article.journal.subdomain}.${rootDomain}/article/view/${article.id}`;
          
          return (
            <div key={article.id} className="py-8 first:pt-0 last:pb-0 group">
              <div className="flex flex-col md:flex-row gap-6">
                <div className="flex-shrink-0 flex items-center justify-center w-12 h-12 rounded-2xl bg-slate-50 text-slate-400 font-bold group-hover:bg-[#007ab2] group-hover:text-white transition-all duration-500">
                   0{i + 1}
                </div>
                
                <div className="flex-1 space-y-4">
                   <div className="flex items-center gap-3">
                      <span className="text-[10px] font-black uppercase tracking-widest text-[#007ab2] px-2 py-0.5 bg-blue-50 rounded-sm">
                        {article.journal.name}
                      </span>
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {formatDate(article.datePublished)}
                      </span>
                   </div>

                   <Link 
                     href={articleUrl}
                     className="block text-xl font-bold text-slate-800 leading-snug hover:text-[#007ab2] transition-colors max-w-4xl"
                   >
                     {article.title}
                   </Link>

                   <div className="flex items-center justify-between">
                      <div className="text-sm font-medium text-slate-500 italic">
                        {article.author.fullName} {article.author.affiliation && `· ${article.author.affiliation}`}
                      </div>
                      <div className="flex items-center gap-2">
                         <span className="text-xs font-black text-slate-400 uppercase tracking-tighter">
                           {article.views.toLocaleString()} Reads
                         </span>
                         <div className="w-8 h-px bg-slate-200" />
                         <Link 
                           href={articleUrl}
                           className="text-xs font-black uppercase tracking-widest flex items-center gap-2 hover:translate-x-1 transition-transform"
                           style={{ color: primaryColor }}
                         >
                           Read Paper <BookOpen className="w-3 h-3" />
                         </Link>
                      </div>
                   </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-12 pt-8 border-t border-slate-100 flex justify-center">
         <Link 
           href="/search/articles" 
           className="px-8 py-3 bg-slate-900 text-white rounded-xl text-sm font-bold uppercase tracking-widest hover:scale-105 transition-all shadow-xl shadow-slate-900/10"
         >
           Browse All Articles
         </Link>
      </div>
    </div>
  );
}
