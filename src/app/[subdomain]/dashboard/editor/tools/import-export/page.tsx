import { getJournalBySubdomain } from "@/lib/journal";
import { notFound } from "next/navigation";
import NativeXmlExportManager from "@/components/tools/NativeXmlExportManager";

export default async function ImportExportPage({ 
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
          <h1 className="text-xl font-bold text-[#1a2b3c] tracking-tight">Import / Export</h1>
          <p className="text-[11px] text-[#007ab2] font-black uppercase tracking-widest mt-0.5">Data Portability Tools</p>
        </div>
      </div>

      <div className="space-y-4">
         <NativeXmlExportManager journalId={journal.id} />
         
         {/* Placeholders for other plugins */}
         <div className="ojs-box bg-white p-6 border border-slate-200 opacity-50">
             <h3 className="text-sm font-bold text-slate-700">Crossref XML Export Plugin</h3>
             <p className="text-xs text-slate-500 mt-1">Export article metadata for Crossref DOI registration.</p>
         </div>
      </div>
    </div>
  );
}
