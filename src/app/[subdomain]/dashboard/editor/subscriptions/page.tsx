import prisma from "@/lib/prisma";
import { getJournalBySubdomain } from "@/lib/journal";
import { notFound } from "next/navigation";
import { Users, Globe, ShieldCheck, Clock, ShieldAlert } from "lucide-react";
import SubscriptionsClient from "@/components/settings/SubscriptionsClient";

export default async function SubscriptionsPage({ 
  params 
}: { 
  params: Promise<{ subdomain: string }> 
}) {
  const { subdomain } = await params;
  const journal = await getJournalBySubdomain(subdomain);
  if (!journal) notFound();

  // Fetch all subscriptions for this journal
  const subscriptions = await prisma.subscription.findMany({
    where: { journalId: journal.id },
    include: { 
      user: {
        select: {
          fullName: true,
          email: true
        }
      },
      payment: true
    },
    orderBy: { startDate: 'desc' }
  });

  const activeCount = subscriptions.filter((s: any) => s.status === "ACTIVE").length;
  const expiredCount = subscriptions.filter((s: any) => s.status === "EXPIRED").length;
  const institutionalCount = subscriptions.filter((s: any) => s.type === "INSTITUTIONAL").length;

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-xl font-bold text-[#1a2b3c] tracking-tight">Subscriptions Management</h1>
          <p className="text-[11px] text-[#007ab2] font-black uppercase tracking-widest mt-0.5">Individual & Institutional Access</p>
        </div>
        <SubscriptionsClient journalId={journal.id} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="ojs-box p-5 flex items-center gap-4 border-l-4 border-l-emerald-500">
           <div className="w-10 h-10 rounded-full bg-emerald-50 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 text-emerald-600" />
           </div>
           <div>
              <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Active</div>
              <div className="text-xl font-black text-slate-800">{activeCount}</div>
           </div>
        </div>
        <div className="ojs-box p-5 flex items-center gap-4">
           <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center">
              <Clock className="w-5 h-5 text-slate-600" />
           </div>
           <div>
              <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Total</div>
              <div className="text-xl font-black text-slate-800">{subscriptions.length}</div>
           </div>
        </div>
        <div className="ojs-box p-5 flex items-center gap-4 border-l-4 border-l-[#007ab2]">
           <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center">
              <Users className="w-5 h-5 text-[#007ab2]" />
           </div>
           <div>
              <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Institutional</div>
              <div className="text-xl font-black text-slate-800">{institutionalCount}</div>
           </div>
        </div>
        <div className="ojs-box p-5 flex items-center gap-4 border-l-4 border-l-orange-400">
           <div className="w-10 h-10 rounded-full bg-orange-50 flex items-center justify-center">
              <ShieldAlert className="w-5 h-5 text-orange-600" />
           </div>
           <div>
              <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Expired</div>
              <div className="text-xl font-black text-slate-800">{expiredCount}</div>
           </div>
        </div>
      </div>

      <div className="ojs-box bg-white overflow-hidden">
        <div className="ojs-box-header px-6 bg-slate-50 border-b border-slate-200 py-3 flex justify-between items-center">
           <h3 className="text-[11px] font-black text-slate-800 uppercase tracking-widest">Subscriber Directory</h3>
           <div className="flex gap-4">
              <select className="text-[10px] font-bold bg-transparent border-none focus:ring-0 text-slate-500 uppercase tracking-wider">
                 <option>All Types</option>
                 <option>Individual</option>
                 <option>Institutional</option>
              </select>
           </div>
        </div>
        <table className="ojs-table">
           <thead>
              <tr>
                 <th>Subscriber</th>
                 <th>Type</th>
                 <th>Status</th>
                 <th>Start Date</th>
                 <th>Expiry Date</th>
                 <th className="text-right">Actions</th>
              </tr>
           </thead>
           <tbody>
              {subscriptions.length === 0 ? (
                 <tr>
                    <td colSpan={6} className="p-12 text-center text-slate-400 italic text-[11px] font-bold">
                       No subscribers found for this journal.
                    </td>
                 </tr>
              ) : (
                subscriptions.map((s: any) => (
                  <tr key={s.id} className="hover:bg-slate-50 transition-colors">
                     <td>
                        {s.type === "INDIVIDUAL" ? (
                           <>
                              <div className="text-[12px] font-bold text-slate-800">{s.user?.fullName || "Anonymous User"}</div>
                              <div className="text-[9px] text-slate-400 font-bold uppercase tracking-tight">{s.user?.email}</div>
                           </>
                        ) : (
                           <>
                              <div className="text-[12px] font-bold text-slate-800">{(s.institutionalDetails as any)?.name || "Institution"}</div>
                              <div className="text-[9px] text-[#007ab2] font-black uppercase tracking-[0.1em]">Institutional Access</div>
                           </>
                        )}
                     </td>
                     <td>
                        <span className={`text-[10px] font-black uppercase tracking-widest ${s.type === 'INSTITUTIONAL' ? 'text-[#007ab2]' : 'text-slate-500'}`}>
                           {s.type}
                        </span>
                     </td>
                     <td>
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-widest border ${
                           s.status === 'ACTIVE' 
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-100' 
                              : 'bg-slate-100 text-slate-500 border-slate-200'
                        }`}>
                           {s.status}
                        </span>
                     </td>
                     <td className="text-[11px] font-bold text-slate-600 uppercase tabular-nums">
                        {new Date(s.startDate).toLocaleDateString()}
                     </td>
                     <td className="text-[11px] font-bold text-slate-600 uppercase tabular-nums">
                        {s.endDate ? new Date(s.endDate).toLocaleDateString() : "Never"}
                     </td>
                     <td className="text-right">
                        <button className="p-1 hover:text-[#007ab2] transition-colors">
                           <ShieldCheck className="w-4 h-4" />
                        </button>
                     </td>
                  </tr>
                ))
              )}
           </tbody>
        </table>
      </div>

      <div className="bg-blue-50/50 border border-blue-100 p-6 rounded-sm flex gap-5">
         <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center shrink-0">
            <Globe className="w-6 h-6 text-[#007ab2]" />
         </div>
         <div className="space-y-1">
            <h4 className="text-[11px] font-black text-slate-800 uppercase tracking-widest">Institutional IP Access</h4>
            <p className="text-xs text-slate-600 leading-relaxed max-w-2xl">
               Institutional subscribers can access full-text content automatically when browsing from authorized IP ranges. You can manage their designated ranges by clicking the <span className="font-bold text-[#007ab2]">&quot;IP Ranges&quot;</span> button above.
            </p>
         </div>
      </div>
    </div>
  );
}
