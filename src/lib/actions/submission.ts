"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { SubmissionStatus } from "@prisma/client";

export async function submitArticle(
  subdomain: string,
  formData: FormData
) {
  const journal = await prisma.journal.findUnique({
    where: { subdomain },
  });

  if (!journal) {
    throw new Error("Journal not found");
  }

  const title = formData.get("title") as string;
  const abstract = formData.get("abstract") as string;
  const authorId = formData.get("authorId") as string; // Ideally from session
  const sectionId = formData.get("sectionId") as string;

  // Mock file handling - in a real app, you'd upload to S3/Disk and get a path
  const file = formData.get("manuscript") as File;
  const filePath = `/uploads/submissions/${Date.now()}_${file.name}`;

  const submission = await prisma.submission.create({
    data: {
      journalId: journal.id,
      authorId: authorId,
      title: title,
      abstract: abstract,
      sectionId: sectionId || null,
      status: SubmissionStatus.SUBMITTED,
      files: {
        create: {
          type: "MANUSCRIPT",
          path: filePath,
        },
      },
    },
  });

  revalidatePath(`/${subdomain}/dashboard/author`);
  return { success: true, submissionId: submission.id };
}
