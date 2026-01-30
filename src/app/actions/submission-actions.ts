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

export async function submitArticle(journalId: string, data: SubmissionData) {
  const user = await getCurrentUser();
  if (!user) throw new Error("Unauthorized");

  // In a real app, `tempFileId` would be looked up in a temp storage table 
  // and moved to permanent storage. For MVP/Parity Stub, we create a record.

  const submission = await prisma.submission.create({
    data: {
      title: data.title,
      abstract: data.abstract,
      status: "SUBMITTED",
      stage: SubmissionStage.SUBMISSION,
      dateSubmitted: new Date(),
      journalId: journalId,
      authorId: user.id
    }
  });

  // If we had a file (stub logic)
  if (data.tempFileId) {
     await prisma.submissionFile.create({
        data: {
           submissionId: submission.id,
           type: "MANUSCRIPT",
           fileStage: "SUBMISSION",
           path: "/files/stub/manuscript.docx",
           originalName: "manuscript.docx",
           mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
           revision: 1
        }
     });
  }

  // Log the action
  await prisma.auditLog.create({
    data: {
      action: "SUBMISSION_CREATED",
      userId: user.id,
      submissionId: submission.id,
      details: "Author submitted new article."
    }
  });

  revalidatePath("/dashboard/author");
  return submission.id;
}
