"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { SubmissionStage } from "@prisma/client";

export async function getPotentialReviewers(journalId: string) {
  const reviewers = await prisma.user.findMany({
    where: {
      roles: {
        some: {
          journalId: journalId,
          role: "REVIEWER"
        }
      }
    },
    select: {
      id: true,
      fullName: true,
      email: true,
      affiliation: true,
      country: true
    }
  });
  return reviewers;
}

export async function assignReviewer(submissionId: string, reviewerId: string, method: string = "DOUBLE_BLIND", stageId: SubmissionStage = SubmissionStage.REVIEW, round: number = 1) {
  // 1. Ensure ReviewRound exists
  const reviewRound = await prisma.reviewRound.upsert({
    where: {
      submissionId_stageId_round: {
        submissionId,
        stageId,
        round
      }
    },
    update: {},
    create: {
      submissionId,
      stageId,
      round
    }
  });

  await prisma.reviewAssignment.create({
    data: {
      submissionId,
      reviewerId,
      reviewRoundId: reviewRound.id,
      status: "PENDING",
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      reviewMethod: method as any,
      dateAssigned: new Date()
    }
  });

  // Create audit log
  await prisma.auditLog.create({
    data: {
      submissionId,
      action: "REVIEWER_ASSIGNED",
      details: `Reviewer assigned for round ${round}. Method: ${method}`
      // userId usually from session, omitting for mvp
    }
  });

  revalidatePath(`/dashboard/editor/submission/${submissionId}`); 
}

export async function respondToReview(assignmentId: string, response: "ACCEPTED" | "DECLINED") {
  await prisma.reviewAssignment.update({
    where: { id: assignmentId },
    data: {
      status: response,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      dateResponse: new Date()
    }
  });
  
  revalidatePath("/dashboard/reviewer");
}

export async function submitReview(assignmentId: string, data: {
  commentsForAuthor: string;
  commentsForEditor: string;
  recommendation: string;
}) {
  await prisma.reviewAssignment.update({
    where: { id: assignmentId },
    data: {
      dateCompleted: new Date(),
      status: "COMPLETED",
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      recommendation: data.recommendation as any,
      commentsForAuthor: data.commentsForAuthor,
      commentsForEditor: data.commentsForEditor
    }
  });

  revalidatePath("/dashboard/reviewer");
}
