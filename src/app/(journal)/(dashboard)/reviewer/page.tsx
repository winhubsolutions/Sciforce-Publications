import { getJournalBySubdomain } from "@/lib/journal";
import prisma from "@/lib/prisma";
import { notFound } from "next/navigation";
import ReviewerDashboardTable from "@/components/reviewer/ReviewerDashboardTable";

export default async function ReviewerDashboard({ 
  params 
}: { 
  params: Promise<{ subdomain: string }> 
}) {
  const { subdomain } = await params;
  const journal = await getJournalBySubdomain(subdomain);
  if (!journal) notFound();

  // Mocked reviewerId - in a real app, from session
  // TODO: Replace with getCurrentUser();
  const reviewerId = "user_1"; 

  const assignments = await prisma.reviewAssignment.findMany({
    where: { reviewerId },
    include: {
      submission: true
    },
    orderBy: { dateAssigned: 'desc' }
  });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Review Assignments</h1>
        <p className="text-slate-500">Provide expert feedback on submitted manuscripts.</p>
      </div>

      <ReviewerDashboardTable assignments={assignments} subdomain={subdomain} />
    </div>
  );
}
