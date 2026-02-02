"use client";

import { TrendingUp, Eye, Download, Users, Share2, Award } from "lucide-react";

interface ImpactBoxProps {
  views: number;
  downloads: number;
  primaryColor: string;
}

export default function ImpactBox({ views, downloads, primaryColor }: ImpactBoxProps) {
  return (
    <div className="bg-white rounded-3xl p-8 shadow-[0_20px_50px_rgba(0,0,0,0.03)] border border-slate-100 mb-10 overflow-hidden relative group">
      <div className="absolute top-0 right-0 w-32 h-32 bg-slate-50 rounded-bl-[100px] -z-0 group-hover:bg-blue-50/50 transition-colors duration-500" />
      
      <div className="relative z-10">
        <div className="flex items-center gap-2 mb-8">
           <TrendingUp className="w-5 h-5" style={{ color: primaryColor }} />
           <h3 className="text-[10px] font-black uppercase tracking-[0.25em] text-slate-400">Research Impact</h3>
        </div>

        <div className="grid grid-cols-2 gap-8">
           <div className="space-y-1">
              <div className="flex items-center gap-2 text-slate-400 mb-1">
                 <Eye className="w-4 h-4" />
                 <span className="text-[10px] font-bold uppercase tracking-widest">Views</span>
              </div>
              <div className="text-3xl font-black text-slate-900 tracking-tighter">
                {views.toLocaleString()}
              </div>
              <div className="text-[9px] font-black text-emerald-500 uppercase">Top 5% this month</div>
           </div>

           <div className="space-y-1">
              <div className="flex items-center gap-2 text-slate-400 mb-1">
                 <Download className="w-4 h-4" />
                 <span className="text-[10px] font-bold uppercase tracking-widest">Downloads</span>
              </div>
              <div className="text-3xl font-black text-slate-900 tracking-tighter">
                {downloads.toLocaleString()}
              </div>
              <div className="text-[9px] font-black text-blue-500 uppercase">Across 24 countries</div>
           </div>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-50 grid grid-cols-3 gap-4">
           <div className="flex flex-col items-center gap-1">
              <div className="p-2 bg-slate-50 rounded-xl text-slate-400 group-hover:text-blue-500 transition-colors">
                 <Share2 className="w-4 h-4" />
              </div>
              <span className="text-[8px] font-black uppercase tracking-tighter text-slate-400">Shared</span>
           </div>
           <div className="flex flex-col items-center gap-1">
              <div className="p-2 bg-slate-50 rounded-xl text-slate-400 group-hover:text-amber-500 transition-colors">
                 <Award className="w-4 h-4" />
              </div>
              <span className="text-[8px] font-black uppercase tracking-tighter text-slate-400">Citations</span>
           </div>
           <div className="flex flex-col items-center gap-1">
              <div className="p-2 bg-slate-50 rounded-xl text-slate-400 group-hover:text-emerald-500 transition-colors">
                 <Users className="w-4 h-4" />
              </div>
              <span className="text-[8px] font-black uppercase tracking-tighter text-slate-400">Readership</span>
           </div>
        </div>
      </div>
    </div>
  );
}
