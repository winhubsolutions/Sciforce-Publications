"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function createGalley(submissionId: string, fileData: { path: string; originalName: string; type: string }) {
  // In OJS, creating a galley often starts by copying a proof or uploading a fresh PDF.
  const galley = await prisma.submissionFile.create({
    data: {
      submissionId,
      path: fileData.path,
      originalName: fileData.originalName,
      type: fileData.type as any,
      fileStage: "GALLEY",
      revision: 1
    }
  });

  await prisma.auditLog.create({
    data: {
      submissionId,
      action: "GALLEY_CREATED",
      details: `New galley created: ${fileData.originalName}`
    }
  });

  revalidatePath(`/dashboard/editor/submission/${submissionId}`);
  return galley;
}

export async function deleteGalley(submissionId: string, fileId: string) {
  await prisma.submissionFile.delete({
    where: { id: fileId }
  });

  await prisma.auditLog.create({
    data: {
      submissionId,
      action: "GALLEY_DELETED",
      details: `Galley file removed: ${fileId}`
    }
  });

  revalidatePath(`/dashboard/editor/submission/${submissionId}`);
}
