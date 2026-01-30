"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function getLibraryFiles(journalId: string) {
  return await prisma.libraryFile.findMany({
    where: { journalId },
    orderBy: { createdAt: 'desc' }
  });
}

export async function createLibraryFile(journalId: string, data: {
  name: string,
  type: string,
  description: string,
  fileUrl: string,
  publicAccess: boolean
}) {
  await prisma.libraryFile.create({
    data: {
      journalId,
      name: data.name,
      type: data.type,
      description: data.description,
      fileUrl: data.fileUrl,
      publicAccess: data.publicAccess
    }
  });

  revalidatePath(`/dashboard/editor/settings`);
}

export async function deleteLibraryFile(id: string) {
  await prisma.libraryFile.delete({
    where: { id }
  });
  
  revalidatePath(`/dashboard/editor/settings`);
}
