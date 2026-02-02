import { getJournalBySubdomain } from "@/lib/journal";
import prisma from "@/lib/prisma";
import { notFound, redirect } from "next/navigation";
import ReviewForm from "@/components/reviewer/ReviewForm";

export default async function ReviewPage({ 
  params 
}: { 
  params: Promise<{ subdomain: string; id: string }> 
}) {
  const { subdomain, id } = await params;
  const journal = await getJournalBySubdomain(subdomain);
  if (!journal) notFound();

  // Mocked reviewerId - in a real app, from session
  const reviewerId = "user_1"; 
  
  // Fetch assignment ensuring it belongs to this reviewer
  // CRITICAL: Do NOT include author details. BLIND REVIEW.
  // We only fetch submission title/abstract.
  const assignment = await (prisma as any).reviewAssignment.findUnique({
    where: { id },
    include: {
      submission: {
         select: {
            title: true,
            abstract: true,
            // DO NOT SELECT AUTHOR
         }
      },
      reviewForm: {
        include: {
          elements: {
            orderBy: { order: 'asc' }
          }
        }
      }
    }
  });

  if (!assignment) notFound();
  if (assignment.reviewerId !== reviewerId) {
      // Basic safeguard, technically authorized user check should happen too
      notFound();
  }

  if (assignment.status !== 'ACCEPTED' && assignment.status !== 'COMPLETED') {
     // If pending, must accept/decline first
      redirect(`/dashboard/reviewer`);
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Perform Review</h1>
        <p className="text-slate-500">Review the manuscript and provide your recommendation.</p>
      </div>
      
      <ReviewForm assignment={assignment} submission={assignment.submission} />
    </div>
  );
}
