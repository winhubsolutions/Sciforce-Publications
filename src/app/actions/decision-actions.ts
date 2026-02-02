"use server";

import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { SubmissionStage } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { sendEmail } from "@/lib/email";

/* eslint-disable @typescript-eslint/no-explicit-any */

export type DecisionType = "ACCEPT_SUBMISSION" | "REVISIONS_REQUIRED" | "RESUBMIT_FOR_REVIEW" | "DECLINE_SUBMISSION" | "SEND_TO_REVIEW" | "CANCEL_COPYEDITING";

export async function recordDecision(submissionId: string, decision: DecisionType, comments: string, currentStage: SubmissionStage, currentRound: number = 1) {
  const user = await getCurrentUser();
  if (!user) throw new Error("Unauthorized");

  // 1. Determine new stage and status
  let newStage: SubmissionStage = currentStage;
  let newStatus: string = "QUEUED";

  switch (decision) {
    case "ACCEPT_SUBMISSION":
      newStage = SubmissionStage.COPYEDITING;
      newStatus = "ACCEPTED";
      break;
    case "REVISIONS_REQUIRED":
      newStage = SubmissionStage.REVIEW; 
      newStatus = "IN_REVIEW";
      break;
    case "RESUBMIT_FOR_REVIEW":
       newStage = SubmissionStage.REVIEW;
       newStatus = "IN_REVIEW";
       break;
    case "DECLINE_SUBMISSION":
      newStatus = "REJECTED";
      break;
    case "SEND_TO_REVIEW":
        newStage = SubmissionStage.REVIEW;
        newStatus = "IN_REVIEW";
        break;
    case "CANCEL_COPYEDITING":
        newStage = SubmissionStage.REVIEW;
        newStatus = "IN_REVIEW";
        break;
  }

  // 2. Find or create ReviewRound if in review
  // 2. Find or create ReviewRound
  let reviewRoundId: string | undefined;
  
  if (newStage === SubmissionStage.REVIEW) {
    // If we are starting a NEW round (Resubmit), increment. 
    // Otherwise (Revisions Required, or initial Send to Review), use current.
    let targetRound = currentRound;
    
    if (decision === "RESUBMIT_FOR_REVIEW") {
       targetRound = currentRound + 1;
    }

    // Checking for initial 'Send to Review' from Submission stage
    if (currentStage === SubmissionStage.SUBMISSION && newStage === SubmissionStage.REVIEW) {
       targetRound = 1;
    }

    const round = await prisma.reviewRound.upsert({
      where: {
        submissionId_stageId_round: {
          submissionId,
          stageId: SubmissionStage.REVIEW,
          round: targetRound
        }
      },
      update: { status: 1 }, // Ensure active
      create: {
        submissionId,
        stageId: SubmissionStage.REVIEW,
        round: targetRound,
        status: 1
      }
    });
    reviewRoundId = round.id;
  }

  // 3. Fetch submission and journal info for email
  const submission = await prisma.submission.findUnique({
    where: { id: submissionId },
    include: {
      author: true,
      journal: true
    }
  });

  if (!submission) throw new Error("Submission not found");

  // 4. Update the submission
  await prisma.submission.update({
    where: { id: submissionId },
    data: {
      stage: newStage,
      status: newStatus as any 
    }
  });

  // 5. Create Decision Log entry
  await prisma.decisionLog.create({
    data: {
      submissionId,
      editorId: user.id,
      decision: newStatus as any,
      stage: currentStage,
      round: currentRound,
      comments,
      reviewRoundId
    }
  });

  // 6. Audit Log
  await prisma.auditLog.create({
    data: {
      action: "EDITOR_DECISION",
      userId: user.id,
      submissionId: submissionId,
      details: `Editor recorded decision: ${decision}.`
    }
  });

  // 7. Send Email and Log it
  if (submission.author?.email) {
    const emailSubject = `[${submission.journal?.name || "Journal"}] Decision on your submission: ${submission.title}`;
    
    const emailResult = await sendEmail({
        to: submission.author.email,
        subject: emailSubject,
        text: comments
    });

    // Save to EmailLog
    await (prisma as any).emailLog.create({
        data: {
            journalId: submission.journalId,
            to: submission.author.email,
            subject: emailSubject,
            body: comments,
            status: emailResult.success ? "SENT" : "FAILED",
            error: emailResult.success ? null : (emailResult.error as any)?.message || String(emailResult.error)
        }
    });
  }

  revalidatePath(`/dashboard/editor/submission/${submissionId}`);
  return { success: true };
}

