import prisma from "@/lib/prisma";
import { getRootDomain } from "@/lib/domain-utils";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Save, Trash, ExternalLink } from "lucide-react";

export default async function EditJournalPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const journal = await prisma.journal.findUnique({ where: { id } });

  if (!journal) notFound();

  const rootDomain = getRootDomain();
  const protocol = process.env.NODE_ENV === "production" ? "https" : "http";

  return (
    <div className="p-8 max-w-4xl mx-auto">
       <div className="mb-6 flex items-center justify-between">
          <div>
            <Link href="/site-admin/journals" className="text-slate-500 hover:text-[#007ab2] text-sm flex items-center gap-1 mb-2">
                <ArrowLeft className="w-4 h-4" /> Back to Journals
            </Link>
            <h2 className="text-2xl font-bold text-slate-800">Edit Journal: {journal.name}</h2>
          </div>
           <Link href={`${protocol}://${journal.subdomain}.${rootDomain}`} target="_blank" className="text-[#007ab2] flex items-center gap-2 text-sm font-bold hover:underline">
             View Public Site <ExternalLink className="w-4 h-4" />
          </Link>
       </div>

       <div className="bg-white border border-slate-200 shadow-b-sm rounded-sm p-8">
            <form className="space-y-6">
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <label className="block col-span-2">
                        <span className="text-sm font-bold text-slate-700 block mb-1">Journal Title</span>
                        <input name="name" defaultValue={journal.name} required type="text" className="w-full border border-slate-300 px-3 py-2 text-sm rounded-sm focus:border-blue-500 outline-none" />
                    </label>

                    <label className="block">
                        <span className="text-sm font-bold text-slate-700 block mb-1">Subdomain</span>
                        <div className="flex items-center">
                            <input name="subdomain" defaultValue={journal.subdomain} required type="text" className="flex-1 border border-slate-300 px-3 py-2 text-sm rounded-l-sm focus:border-blue-500 outline-none" />
                             <span className="bg-slate-100 border border-l-0 border-slate-300 text-slate-500 text-sm px-3 py-2 rounded-r-sm">.{rootDomain}</span>
                        </div>
                    </label>

                    <label className="block">
                        <span className="text-sm font-bold text-slate-700 block mb-1">ISSN</span>
                        <input name="issn" defaultValue={journal.issn || ''} type="text" className="w-full border border-slate-300 px-3 py-2 text-sm rounded-sm focus:border-blue-500 outline-none" placeholder="XXXX-XXXX" />
                    </label>
                </div>

                <label className="block">
                    <span className="text-sm font-bold text-slate-700 block mb-1">Description</span>
                    <textarea name="description" rows={4} className="w-full border border-slate-300 px-3 py-2 text-sm rounded-sm focus:border-blue-500 outline-none" defaultValue={journal.description || ''}></textarea>
                </label>

                 <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-sm text-sm text-yellow-800">
                    <strong>Note:</strong> Advanced settings like Sections, Categories, and Roles are managed within the journal's own dashboard by its Manager/Editor.
                 </div>

                <div className="border-t border-slate-100 pt-6 flex justify-between items-center">
                    <button type="button" className="text-red-600 hover:text-red-800 text-sm font-bold flex items-center gap-2">
                        <Trash className="w-4 h-4" /> Delete Journal
                    </button>
                    <button 
                        type="submit" 
                        className="bg-[#007ab2] text-white px-5 py-2 rounded-sm font-bold flex items-center gap-2 hover:bg-[#006a9b] transition-colors"
                    >
                        <Save className="w-4 h-4" />
                        Save Changes
                    </button>
                </div>

            </form>
       </div>
    </div>
  );
}
