"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function createIssue(journalId: string, data: { volume: number; number: number; year: number; title: string }) {
  // Ensure volume exists or find it. For simplistic OJS parity, we might just assume volume exists or create on fly.
  // OJS usually manages Issues independently, but often tied to a Volume.
  // Let's first check if a volume for this number exists, if not create it.
  
  let volume = await prisma.volume.findFirst({
    where: {
      journalId,
      number: data.volume
    }
  });

  if (!volume) {
    volume = await prisma.volume.create({
      data: {
        journalId,
        number: data.volume,
        year: data.year
      }
    });
  }

  await prisma.issue.create({
    data: {
      journalId,
      volumeId: volume.id,
      number: data.number,
      year: data.year,
      title: data.title || null,
      isPublished: false // OJS Manual Workflow: Always false initially
    }
  });

  revalidatePath(`/dashboard/editor/issues`);
}

export async function toggleIssuePublish(issueId: string, isPublished: boolean) {
  await prisma.issue.update({
    where: { id: issueId },
    data: { isPublished }
  });
  revalidatePath(`/dashboard/editor/issues`);
}
