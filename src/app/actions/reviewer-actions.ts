"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";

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

export async function assignReviewer(submissionId: string, reviewerId: string, method: string = "DOUBLE_BLIND") {
  await prisma.reviewAssignment.create({
    data: {
      submissionId,
      reviewerId,
      status: "PENDING",
      // @ts-expect-error - Stale Prisma types
      reviewMethod: method,
      dateAssigned: new Date()
    }
  });

  // Create audit log
  await prisma.auditLog.create({
    data: {
      submissionId,
      action: "REVIEWER_ASSIGNED",
      details: `Reviewer assigned for round 1. Method: ${method}`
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
      // @ts-expect-error - Stale Prisma types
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
      // @ts-expect-error - Enum mismatch
      recommendation: data.recommendation,
      commentsForAuthor: data.commentsForAuthor,
      commentsForEditor: data.commentsForEditor
    }
  });

  revalidatePath("/dashboard/reviewer");
}
