"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function getPublishedIssues(journalId: string) {
  return prisma.issue.findMany({
    where: { journalId },
    orderBy: [{ year: 'desc' }, { number: 'desc' }],
    include: {
        volume: true
    }
  });
}

export async function scheduleSubmission(submissionId: string, issueId: string) {
  // In OJS, this sets the 'issueId' on the submission and changes status to SCHEDULED or PUBLISHED
  // depending on if the issue is published.
  
  await prisma.submission.update({
    where: { id: submissionId },
    data: {
        issueId: issueId,
        status: "ACCEPTED",
        // @ts-expect-error - Prisma types might be out of sync with schema for SubmissionStage enum
        stage: "PRODUCTION"
    }
  });

  await prisma.auditLog.create({
    data: {
      submissionId,
      action: "SUBMISSION_SCHEDULED",
      details: `Submission scheduled for issue ID: ${issueId}`
    }
  });

  revalidatePath(`/dashboard/editor/submission/${submissionId}`);
}
