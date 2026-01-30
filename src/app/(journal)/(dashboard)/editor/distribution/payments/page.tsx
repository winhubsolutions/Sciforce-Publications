import { getJournalBySubdomain } from "@/lib/journal";
import { notFound } from "next/navigation";
import PaymentManager from "@/components/settings/PaymentManager";
import { getUser } from "@/lib/auth"; // Assuming auth helper exists, or mock

export default async function PaymentsPage({ params }: { params: Promise<{ subdomain: string }> }) {
  const { subdomain } = await params;
  const journal = await getJournalBySubdomain(subdomain);
  if (!journal) notFound();

  // Mock user for now if auth not fully wired in stub context
  // In real app: const user = await getUser();
  const currentUserId = "user_123"; 

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-[#1a2b3c] tracking-tight">Distribution & Access</h1>
          <p className="text-[11px] text-[#007ab2] font-black uppercase tracking-widest mt-0.5">Payments, Licenses, and Indexing</p>
        </div>
      </div>
      
      {/* We could have tabs here for Licensing/Indexing, but focusing on Payments for this task */}
      <PaymentManager journalId={journal.id} currentUserId={currentUserId} />
    </div>
  );
}
