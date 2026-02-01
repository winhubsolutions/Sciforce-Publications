"use server";

import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth"; // Assuming you have an auth util
import { SubmissionStage } from "@prisma/client";
import { revalidatePath } from "next/cache";

interface SubmissionData {
  title: string;
  abstract: string;
  tempFileId: string | null;
}

export async function createDraftSubmission(journalId: string) {
  const user = await getCurrentUser();
  if (!user) throw new Error("Unauthorized");

  const submission = await prisma.submission.create({
    data: {
      title: "Untitled Submission",
      abstract: "",
      status: "SUBMITTED", // Temporarily using SUBMITTED, ideally should be INCOMPLETE
      stage: SubmissionStage.SUBMISSION,
      dateSubmitted: new Date(),
      journalId: journalId,
      authorId: user.id
    }
  });

  return submission.id;
}

export async function finalizeSubmission(submissionId: string, data: SubmissionData) {
  const user = await getCurrentUser();
  if (!user) throw new Error("Unauthorized");

  await prisma.submission.update({
    where: { id: submissionId },
    data: {
      title: data.title,
      abstract: data.abstract,
      status: "SUBMITTED",
      dateSubmitted: new Date(), // Update timestamp to actual submission time
    }
  });

  // Log the action
  await prisma.auditLog.create({
    data: {
      action: "SUBMISSION_CREATED",
      userId: user.id,
      submissionId: submissionId,
      details: "Author finalized submission."
    }
  });

  revalidatePath("/dashboard/author");
  return submissionId;
}

export async function deleteSubmission(submissionId: string) {
  const user = await getCurrentUser();
  if (!user || !user.isSiteAdmin) {
    // Check if user is editor for this specific journal
    const submission = await prisma.submission.findUnique({
      where: { id: submissionId },
      include: { journal: { include: { roles: { where: { userId: user?.id, role: "EDITOR" } } } } }
    });
    
    if (!submission || submission.journal.roles.length === 0) {
      throw new Error("Unauthorized: Only editors or site admins can delete submissions.");
    }
  }

  // Delete all related records manually since cascade might not be set in schema
  await prisma.$transaction([
    prisma.auditLog.deleteMany({ where: { submissionId } }),
    prisma.decisionLog.deleteMany({ where: { submissionId } }),
    prisma.reviewAssignment.deleteMany({ where: { submissionId } }),
    prisma.submissionFile.deleteMany({ where: { submissionId } }),
    prisma.usageStat.deleteMany({ where: { submissionId } }),
    prisma.plagiarismCheck.deleteMany({ where: { submissionId } }),
    prisma.submission.delete({ where: { id: submissionId } })
  ]);

  revalidatePath("/dashboard/editor");
  return { success: true };
}

