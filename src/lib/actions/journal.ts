"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function updateJournalSettings(journalId: string, settings: any) {
  const journal = await prisma.journal.findUnique({
    where: { id: journalId },
  });

  if (!journal) throw new Error("Journal not found");

  // Merge settings
  const currentSettings = (journal.settings as any) || {};
  const updatedSettings = { ...currentSettings, ...settings };

  await prisma.journal.update({
    where: { id: journalId },
    data: {
      settings: updatedSettings,
    },
  });

  revalidatePath(`/${journal.subdomain}/dashboard/editor/settings`);
  return { success: true };
}

export async function getJournalPayments(journalId: string) {
  return prisma.payment.findMany({
    where: { journalId },
    include: {
      user: {
        select: {
          fullName: true,
          email: true
        }
      }
    },
    orderBy: { createdAt: 'desc' }
  });
}
