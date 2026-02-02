import { getJournalBySubdomain } from "@/lib/journal";
import prisma from "@/lib/prisma";
import { notFound } from "next/navigation";

/* eslint-disable @typescript-eslint/no-explicit-any */
import SubmissionWorkflowTabs from "@/components/workflow/SubmissionWorkflowTabs";
import WorkflowHeader from "@/components/workflow/WorkflowHeader";

export default async function SubmissionDetailPage({ 
  params 
}: { 
  params: Promise<{ subdomain: string; id: string }> 
}) {
  const { subdomain, id } = await params;
  const journal = await getJournalBySubdomain(subdomain);
  
  if (!journal) notFound();

  const submission = await prisma.submission.findUnique({
    where: { id },
    include: {
      author: true,
      reviews: {
        include: { 
          reviewer: true,
          formResponses: true,
          reviewForm: {
            include: { elements: true }
          }
        }
      },
      files: true,
      reviewRounds: true,
      decisionLogs: {
        include: { editor: true },
        orderBy: { createdAt: 'desc' }
      },
      discussions: {
        include: {
          messages: {
            include: {
              user: {
                select: {
                  id: true,
                  fullName: true,
                  email: true
                }
              }
            }
          },
          participants: {
            include: {
              user: {
                select: {
                  id: true,
                  fullName: true,
                  email: true
                }
              }
            }
          }
        }
      },
      auditLogs: {
        include: { user: true },
        orderBy: { createdAt: 'desc' }
      },
      payments: true
    }
  });

  if (!submission) notFound();

  const issues = await prisma.issue.findMany({
    where: { journalId: journal.id },
    include: { volume: true },
    orderBy: { datePublished: 'desc' }
  });

  const sections = await prisma.section.findMany({
    where: { journalId: journal.id },
    orderBy: { title: 'asc' }
  });

  return (
    <div className="min-h-screen bg-[#e8eced] -m-4 md:-m-6 selection:bg-[#007ab2]/10">
      <WorkflowHeader submission={submission as any} />

      <div className="mx-10 mb-12">
        <SubmissionWorkflowTabs 
          submission={{
            ...(submission as any),
            status: submission.status as string,
            stage: submission.stage as string,
            files: (submission as any).files?.map((f: any) => ({ ...f, type: f.type || '' })) || [],
            reviewRounds: (submission as any).reviewRounds?.map((r: any) => ({ ...r, status: r.status?.toString() || null })) || []
          }} 
          issues={issues}
          sections={sections}
          apcSettings={journal.settings as any}
        />
      </div>
    </div>
  );
}
