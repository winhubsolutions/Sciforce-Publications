import prisma from "@/lib/prisma";
import { getJournalBySubdomain } from "@/lib/journal";
import { notFound } from "next/navigation";
import { CreditCard, DollarSign, Download, Clock } from "lucide-react";

export default async function PaymentsPage({ 
  params 
}: { 
  params: Promise<{ subdomain: string }> 
}) {
  const { subdomain } = await params;
  const journal = await getJournalBySubdomain(subdomain);
  if (!journal) notFound();

  // Fetch recent payments using the synchronized schema
  const payments = await prisma.payment.findMany({
    where: { journalId: journal.id },
    include: { 
      user: {
        select: {
          fullName: true,
          email: true
        }
      }
    },
    orderBy: { createdAt: 'desc' },
    take: 20
  });

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-xl font-bold text-[#1a2b3c] tracking-tight">Financial Records</h1>
          <p className="text-[11px] text-[#007ab2] font-black uppercase tracking-widest mt-0.5">Payment History & Fees</p>
        </div>
        <button className="ojs-btn ojs-btn-secondary flex items-center gap-2">
            <Download className="w-3.5 h-3.5" /> Export Ledger
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="ojs-box p-6 flex items-center gap-4">
           <div className="w-10 h-10 rounded-full bg-emerald-50 flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-emerald-600" />
           </div>
           <div>
              <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Total Revenue</div>
              <div className="text-xl font-black text-slate-800">$12,450.00</div>
           </div>
        </div>
        <div className="ojs-box p-6 flex items-center gap-4">
           <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center">
              <Clock className="w-5 h-5 text-slate-600" />
           </div>
           <div>
              <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Pending Fees</div>
              <div className="text-xl font-black text-slate-800">$840.00</div>
           </div>
        </div>
        <div className="ojs-box p-6 flex items-center gap-4 border-l-4 border-l-[#007ab2]">
           <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center">
              <CreditCard className="w-5 h-5 text-[#007ab2]" />
           </div>
           <div>
              <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Fee Type</div>
              <div className="text-xl font-black text-slate-800">Gold OA (APC)</div>
           </div>
        </div>
      </div>

      <div className="ojs-box bg-white overflow-hidden">
        <div className="ojs-box-header px-6 bg-slate-50 border-b border-slate-200 py-3">
           <h3 className="text-[11px] font-black text-slate-800 uppercase tracking-widest">Recent Transactions</h3>
        </div>
        <table className="ojs-table">
           <thead>
              <tr>
                 <th>Date</th>
                 <th>Payer</th>
                 <th>Reference</th>
                 <th>Amount</th>
                 <th className="text-center">Status</th>
              </tr>
           </thead>
           <tbody>
              {payments.length === 0 ? (
                 <tr>
                    <td colSpan={5} className="p-10 text-center text-slate-400 italic text-[11px] font-bold">No payment records found.</td>
                 </tr>
              ) : (
                payments.map((p: any) => (
                  <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                     <td className="text-[11px] font-bold text-slate-600 uppercase tabular-nums">
                        {new Date(p.createdAt).toLocaleDateString()}
                     </td>
                     <td>
                        <div className="text-[12px] font-bold text-slate-800">{(p.user as any)?.fullName || "Member"}</div>
                        <div className="text-[9px] text-slate-400 font-bold uppercase tracking-tight">{p.user?.email}</div>
                     </td>
                     <td className="text-[11px] font-mono font-bold text-slate-500 uppercase">
                        {p.reference || `REF-${p.id.slice(-6).toUpperCase()}`}
                     </td>
                     <td className="text-[11px] font-black text-slate-800 tabular-nums">
                        ${p.amount.toFixed(2)}
                     </td>
                     <td className="text-center">
                        <span className="inline-flex items-center px-1.5 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-100 text-[9px] font-black uppercase tracking-widest">
                           Completed
                        </span>
                     </td>
                  </tr>
                ))
              )}
           </tbody>
        </table>
      </div>

      <div className="flex justify-between items-start pt-4">
         <div className="max-w-md p-6 bg-slate-900 text-white rounded-sm space-y-3">
            <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Editorial Note</h4>
            <p className="text-xs leading-relaxed font-bold italic opacity-80">
               &quot;Payments are processed via the integrated gateway. Manual waivers can be applied by Journal Managers in the Distribution settings.&quot;
            </p>
         </div>
         <p className="text-[10px] font-bold text-slate-400 uppercase italic max-w-xs text-right">
            Fee structures and gateway configurations are managed under Distribution &gt; Payments.
         </p>
      </div>
    </div>
  );
}
