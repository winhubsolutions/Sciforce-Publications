import prisma from "@/lib/prisma";
import Link from "next/link";
import { Plus, ExternalLink, Edit } from "lucide-react";

export default async function HostedJournalsPage() {
  const journals = await prisma.journal.findMany({
    orderBy: { name: 'asc' },
    include: {
        _count: {
            select: { issues: true, submissions: true }
        }
    }
  });

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <div>
            <h2 className="text-2xl font-bold text-slate-800">Hosted Journals</h2>
            <p className="text-sm text-slate-500">Manage all journals hosted on this platform.</p>
        </div>
        <Link 
            href="/site-admin/journals/create" 
            className="flex items-center gap-2 bg-[#007ab2] text-white px-4 py-2 rounded-sm font-medium hover:bg-[#006a9b] transition-colors"
        >
            <Plus className="w-4 h-4" />
            Create Journal
        </Link>
      </div>

      <div className="bg-white border border-slate-200 shadow-sm rounded-sm overflow-hidden">
        <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-semibold">
                <tr>
                    <th className="px-6 py-3">Journal Name</th>
                    <th className="px-6 py-3">Subdomain</th>
                    <th className="px-6 py-3">Issues</th>
                    <th className="px-6 py-3">Submissions</th>
                    <th className="px-6 py-3 text-right">Actions</th>
                </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
                {journals.length === 0 ? (
                    <tr>
                        <td colSpan={5} className="px-6 py-8 text-center text-slate-400 italic">No journals found. Create your first one!</td>
                    </tr>
                ) : (
                    journals.map((journal) => (
                        <tr key={journal.id} className="hover:bg-slate-50 group transition-colors">
                            <td className="px-6 py-4 font-medium text-slate-900">
                                {journal.name}
                                <div className="text-xs text-slate-500 font-normal truncate max-w-xs">{journal.description}</div>
                            </td>
                            <td className="px-6 py-4 font-mono text-xs text-slate-600">
                                {journal.subdomain}
                            </td>
                            <td className="px-6 py-4 text-slate-600">
                                {journal._count.issues}
                            </td>
                             <td className="px-6 py-4 text-slate-600">
                                {journal._count.submissions}
                            </td>
                            <td className="px-6 py-4 text-right">
                                <div className="flex items-center justify-end gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <Link href={`http://${journal.subdomain}.localhost:3000`} target="_blank" className="text-slate-400 hover:text-[#007ab2]" title="Visit Site">
                                        <ExternalLink className="w-4 h-4" />
                                    </Link>
                                    <Link href={`/site-admin/journals/${journal.id}`} className="text-[#007ab2] hover:text-[#005a8e] font-medium flex items-center gap-1">
                                        <Edit className="w-4 h-4" /> Edit
                                    </Link>
                                </div>
                            </td>
                        </tr>
                    ))
                )}
            </tbody>
        </table>
      </div>
    </div>
  );
}
