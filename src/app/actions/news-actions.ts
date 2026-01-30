"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function getAnnouncements(journalId: string) {
  return prisma.announcement.findMany({
    where: { journalId },
    orderBy: { datePosted: 'desc' }
  });
}

export async function createAnnouncement(journalId: string, data: { 
  title: string, 
  content: string, 
  shortDescription?: string, 
  dateExpire?: Date, 
  isPublic: boolean 
}) {
  await prisma.announcement.create({
    data: {
      journalId,
      title: data.title,
      content: data.content,
      shortDescription: data.shortDescription,
      dateExpire: data.dateExpire,
      isPublic: data.isPublic
    }
  });

  revalidatePath(`/dashboard/editor/announcements`);
}

export async function updateAnnouncement(id: string, data: { 
  title: string, 
  content: string, 
  shortDescription?: string, 
  dateExpire?: Date, 
  isPublic: boolean 
}) {
  await prisma.announcement.update({
    where: { id },
    data: {
      title: data.title,
      content: data.content,
      shortDescription: data.shortDescription,
      dateExpire: data.dateExpire,
      isPublic: data.isPublic
    }
  });

  revalidatePath(`/dashboard/editor/announcements`);
}

export async function deleteAnnouncement(id: string) {
  await prisma.announcement.delete({
    where: { id }
  });

  revalidatePath(`/dashboard/editor/announcements`);
}
