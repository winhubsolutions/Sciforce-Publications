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
      number: data.number.toString(),
      year: data.year,
      title: data.title || null,
      isPublished: false // OJS Manual Workflow: Always false initially
    }
  });

  revalidatePath(`/dashboard/editor/issues`);
}

export async function updateIssueData(issueId: string, data: { volume: string; number: string; year: string; title: string; description: string; urlPath?: string }) {
  const issue = await prisma.issue.findUnique({
    where: { id: issueId },
    include: { volume: true }
  });

  if (!issue) throw new Error("Issue not found");

  // If volume number changed, find or create new volume
  let volumeId = issue.volumeId;
  if (issue.volume?.number.toString() !== data.volume) {
    let volume = await prisma.volume.findFirst({
      where: { journalId: issue.journalId, number: parseInt(data.volume) }
    });

    if (!volume) {
      volume = await prisma.volume.create({
        data: {
          journalId: issue.journalId,
          number: parseInt(data.volume),
          year: parseInt(data.year)
        }
      });
    }
    volumeId = volume.id;
  }

  await prisma.issue.update({
    where: { id: issueId },
    data: {
      volumeId,
      number: data.number,
      year: parseInt(data.year),
      title: data.title || null,
      description: data.description || null,
      urlPath: data.urlPath || null
       // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } as any
  });

  revalidatePath(`/dashboard/editor/issues/${issueId}`);
  return { success: true };
}

export async function toggleIssuePublish(issueId: string, isPublished: boolean) {
  await prisma.issue.update({
    where: { id: issueId },
    data: { isPublished }
  });
  revalidatePath(`/dashboard/editor/issues`);
}

export async function addSubmissionToIssue(issueId: string, submissionId: string) {
  await prisma.submission.update({
    where: { id: submissionId },
    data: {
      issueId,
      status: 'PUBLISHED'
    }
  });

  revalidatePath(`/dashboard/editor/issues/${issueId}`);
  return { success: true };
}

export async function removeSubmissionFromIssue(submissionId: string, issueId: string) {
  await prisma.submission.update({
    where: { id: submissionId },
    data: {
      issueId: null,
      status: 'ACCEPTED'
    }
  });

  revalidatePath(`/dashboard/editor/issues/${issueId}`);
  return { success: true };
}

export async function getAvailableSubmissions(journalId: string) {
  const submissions = await prisma.submission.findMany({
    where: {
      journalId,
      status: 'ACCEPTED',
      issueId: null
    },
    include: {
      author: {
        select: {
          id: true,
          fullName: true,
          email: true
        }
      },
      section: {
        select: {
          id: true,
          title: true
        }
      }
    },
    orderBy: {
      dateSubmitted: 'desc'
    }
  });

  return submissions;
}

export async function createIssueGalley(issueId: string, data: { label: string; locale?: string; publisherId?: string; fileUrl: string }) {
  const galley = await prisma.issueGalley.create({
    data: {
      issueId,
      label: data.label,
      locale: data.locale,
      publisherId: data.publisherId,
      fileUrl: data.fileUrl
    }
  });

  revalidatePath(`/dashboard/editor/issues/${issueId}`);
  return galley;
}

export async function deleteIssueGalley(galleyId: string, issueId: string) {
  await prisma.issueGalley.delete({
    where: { id: galleyId }
  });

  revalidatePath(`/dashboard/editor/issues/${issueId}`);
  return { success: true };
}
