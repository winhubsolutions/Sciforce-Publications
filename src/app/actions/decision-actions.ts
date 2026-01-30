"use server";

import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { SubmissionStage } from "@prisma/client";
import { revalidatePath } from "next/cache";

export type DecisionType = "ACCEPT_SUBMISSION" | "REVISIONS_REQUIRED" | "RESUBMIT_FOR_REVIEW" | "DECLINE_SUBMISSION";

export async function recordDecision(submissionId: string, decision: DecisionType, comments: string) {
  const user = await getCurrentUser();
  if (!user) throw new Error("Unauthorized");

  // In a real app, verify user is EDITOR for this journal

  // 1. Update the submission status based on decision
  let newStage: SubmissionStage = SubmissionStage.REVIEW;
  let newStatus: string = "QUEUED";

  switch (decision) {
    case "ACCEPT_SUBMISSION":
      newStage = SubmissionStage.COPYEDITING;
      newStatus = "ACCEPTED";
      break;
    case "REVISIONS_REQUIRED":
      newStage = SubmissionStage.REVIEW; // Stays in review, but status changes
      newStatus = "REVISIONS_REQUESTED";
      break;
    case "RESUBMIT_FOR_REVIEW":
       newStage = SubmissionStage.REVIEW;
       newStatus = "RESUBMIT_FOR_REVIEW";
       break;
    case "DECLINE_SUBMISSION":
      newStage = SubmissionStage.PRODUCTION; // OJS moves declined to archives/production queue mostly or just marks logic
      newStatus = "DECLINED";
      break;
  }

  // If declined, logic might differ (archiving), but for Parity MVP we update status.

  await prisma.submission.update({
    where: { id: submissionId },
    data: {
      stage: newStage,
      status: newStatus
    }
  });

  // 2. Log the decision in Audit Log
  await prisma.auditLog.create({
    data: {
      action: "EDITOR_DECISION",
      userId: user.id,
      submissionId: submissionId,
      details: `Editor recorded decision: ${decision}. Comments: ${comments.substring(0, 100)}...`
    }
  });

  // 3. (Stub) Notify Author
  // await sendEmail(authorId, ...)

  revalidatePath(`/dashboard/editor/submission/${submissionId}`);
  return { success: true };
}
