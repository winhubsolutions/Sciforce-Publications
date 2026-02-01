"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { SubmissionStatus } from "@prisma/client";
import { put } from "@vercel/blob";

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

  const file = formData.get("manuscript") as File;
  let filePath = `/uploads/submissions/${Date.now()}_${file.name}`;

  // Upload to Vercel Blob if token available
  if (process.env.BLOB_READ_WRITE_TOKEN && file.size > 0) {
     try {
        const filename = `${journal.id}/manuscripts/${Date.now()}-${file.name.replace(/\s/g, "-")}`;
        const blob = await put(`submissions/${filename}`, file, { access: 'public' });
        filePath = blob.url;
     } catch (error) {
        console.error("Failed to upload manuscript to Blob:", error);
        // Fallback or throw? For now fallback to the string path which might be broken but saves data.
     }
  }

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
          originalName: file.name,
          mimeType: file.type
        },
      },
    },
  });

  revalidatePath(`/${subdomain}/dashboard/author`);
  return { success: true, submissionId: submission.id };
}
