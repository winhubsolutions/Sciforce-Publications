import { getJournalBySubdomain } from "@/lib/journal";
import { notFound } from "next/navigation";
import { Landmark, Plus, Search } from "lucide-react";

export default async function InstitutionsPage({ 
  params 
}: { 
  params: Promise<{ subdomain: string }> 
}) {
  const { subdomain } = await params;
  const journal = await getJournalBySubdomain(subdomain);
  if (!journal) notFound();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
           <h1 className="text-xl font-bold text-[#1a2b3c] tracking-tight">Institutions</h1>
           <p className="text-[11px] text-[#007ab2] font-black uppercase tracking-widest mt-0.5">Institutional Subscriptions & IP Ranges</p>
        </div>
        <button className="ojs-btn ojs-btn-primary flex items-center gap-2">
           <Plus className="w-4 h-4" /> Register Institution
        </button>
      </div>

      <div className="ojs-box bg-white">
         <div className="p-4 border-b border-slate-200 flex items-center gap-2">
            <Search className="w-4 h-4 text-slate-400" />
            <input 
               placeholder="Search institutions by name or IP..." 
               className="text-xs font-bold w-full outline-none placeholder:text-slate-300"
            />
         </div>
         
         <div className="p-12 text-center text-slate-400 text-[11px] font-bold uppercase tracking-widest italic">
            No institutions registered.
         </div>
      </div>
    </div>
  );
}
