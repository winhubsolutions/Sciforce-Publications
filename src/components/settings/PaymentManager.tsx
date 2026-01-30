"use client";

import { useState, useEffect } from "react";
import { getPayments, createPayment, markPaymentPaid } from "@/app/actions/payment-actions";
import { DollarSign, Search, CheckCircle, Clock, AlertCircle } from "lucide-react";

export default function PaymentManager({ journalId, currentUserId }: { journalId: string, currentUserId: string }) {
  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    loadPayments();
  }, [journalId]);

  async function loadPayments() {
    try {
        const data = await getPayments(journalId);
        setPayments(data);
    } catch(e) { console.error(e) } 
    finally { setLoading(false); }
  }

  const handleMarkPaid = async (id: string) => {
      if(!confirm("Mark this transaction as PAID?")) return;
      await markPaymentPaid(id);
      loadPayments();
  };

  // Stub for creating a manual payment (simulating an author paying via offline methods)
  const handleCreateStub = async () => {
      await createPayment(journalId, currentUserId, {
          amount: 150.00,
          type: 'PUBLICATION_FEE',
          description: 'Publication Fee for Article 123',
          gateway: 'MANUAL'
      });
      setShowModal(false);
      loadPayments();
  };

  return (
    <div className="space-y-6">
       <div className="flex justify-between items-center bg-slate-50 p-6 border border-slate-200 rounded-sm">
           <div>
               <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                   <DollarSign className="w-5 h-5 text-[#007ab2]" /> Payments & Fees
               </h2>
               <p className="text-xs text-slate-500 mt-1">Manage processing fees and payment history.</p>
           </div>
           <button 
             onClick={() => setShowModal(true)}
             className="ojs-btn ojs-btn-primary"
            >
               Record Payment
           </button>
       </div>

       <div className="ojs-box bg-white overflow-hidden border border-slate-200">
          <table className="w-full text-left text-xs font-medium text-slate-700">
              <thead className="bg-slate-50 border-b border-slate-200 text-[10px] uppercase font-black text-slate-500">
                  <tr>
                      <th className="px-6 py-3">Date</th>
                      <th className="px-6 py-3">User</th>
                      <th className="px-6 py-3">Description</th>
                      <th className="px-6 py-3">Gateway</th>
                      <th className="px-6 py-3 text-right">Amount</th>
                      <th className="px-6 py-3 text-center">Status</th>
                      <th className="px-6 py-3 text-right">Actions</th>
                  </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                  {payments.map(payment => (
                      <tr key={payment.id} className="hover:bg-slate-50 transition-colors">
                          <td className="px-6 py-3 text-slate-500">{new Date(payment.createdAt).toLocaleDateString()}</td>
                          <td className="px-6 py-3 font-bold">{payment.user?.fullName}</td>
                          <td className="px-6 py-3">{payment.description || '-'}</td>
                          <td className="px-6 py-3"><span className="bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded text-[10px] uppercase font-bold">{payment.gateway}</span></td>
                          <td className="px-6 py-3 text-right font-mono">${payment.amount.toFixed(2)}</td>
                          <td className="px-6 py-3 text-center">
                              {payment.status === 'PAID' ? (
                                  <span className="inline-flex items-center gap-1 text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide border border-emerald-100">
                                      <CheckCircle className="w-3 h-3" /> Paid
                                  </span>
                              ) : (
                                  <span className="inline-flex items-center gap-1 text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide border border-amber-100">
                                      <Clock className="w-3 h-3" /> Pending
                                  </span>
                              )}
                          </td>
                          <td className="px-6 py-3 text-right">
                              {payment.status !== 'PAID' && (
                                  <button onClick={() => handleMarkPaid(payment.id)} className="text-[#007ab2] hover:text-[#005a8e] font-bold text-[10px] uppercase underline">Mark Paid</button>
                              )}
                          </td>
                      </tr>
                  ))}
                  {payments.length === 0 && !loading && (
                      <tr>
                          <td colSpan={7} className="px-6 py-8 text-center text-slate-400 italic">No payments found.</td>
                      </tr>
                  )}
              </tbody>
          </table>
       </div>

       {showModal && (
           <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
               <div className="bg-white rounded w-full max-w-md p-6 shadow-xl animate-in zoom-in-95 duration-200">
                   <h3 className="text-lg font-bold text-slate-800 mb-4">Record Manual Payment</h3>
                   <div className="space-y-4">
                       <div className="p-4 bg-yellow-50 border-l-4 border-yellow-400 text-yellow-800 text-xs">
                           <p className="font-bold">Stub Interface</p>
                           <p>For this phase, creating a test payment of $150.00 for the current user.</p>
                       </div>
                       <div className="flex justify-end gap-3 mt-6">
                           <button onClick={() => setShowModal(false)} className="px-4 py-2 text-sm font-bold text-slate-500 hover:bg-slate-100 rounded">Cancel</button>
                           <button onClick={handleCreateStub} className="px-4 py-2 text-sm font-bold text-white bg-[#007ab2] hover:bg-[#005a8e] rounded shadow-sm">Create Record</button>
                       </div>
                   </div>
               </div>
           </div>
       )}
    </div>
  );
}
