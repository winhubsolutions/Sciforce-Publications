"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { sendEmail } from "@/lib/email";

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
  isPublic: boolean,
  sendEmail?: boolean
}) {
  const announcement = await prisma.announcement.create({
    data: {
      journalId,
      title: data.title,
      content: data.content,
      shortDescription: data.shortDescription,
      dateExpire: data.dateExpire,
      isPublic: data.isPublic
    }
  });

  if (data.sendEmail) {
    try {
      const users = await prisma.user.findMany({
        where: {
          roles: {
            some: { journalId }
          }
        },
        select: { email: true }
      });

      const emails = users.map(u => u.email).filter(Boolean) as string[];

      if (emails.length > 0) {
        await sendEmail({
          to: emails,
          subject: `New Announcement: ${data.title}`,
          text: `${data.shortDescription || ""}\n\n${data.content}`,
        });
      }
    } catch (error) {
      console.error("Failed to send announcement email broadcast:", error);
    }
  }

  revalidatePath(`/dashboard/editor/announcements`);
  return announcement;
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
