"use server";

import prisma from "@/lib/prisma";
import { Role } from "@prisma/client";
import { revalidatePath } from "next/cache";

export async function assignUserRole(journalId: string, userId: string, role: Role) {
  try {
    await prisma.userJournalRole.upsert({
      where: {
        userId_journalId_role: {
          userId,
          journalId,
          role
        }
      },
      update: {}, // Role already exists
      create: {
        userId,
        journalId,
        role
      }
    });

    revalidatePath(`/dashboard/editor/settings`);
    return { success: true };
  } catch (error) {
    const err = error as Error;
    return { success: false, error: err.message };
  }
}

export async function removeUserRole(journalId: string, userId: string, role: Role) {
  try {
    await prisma.userJournalRole.delete({
      where: {
        userId_journalId_role: {
          userId,
          journalId,
          role
        }
      }
    });

    revalidatePath(`/dashboard/editor/settings`);
    return { success: true };
  } catch (error) {
    const err = error as Error;
    return { success: false, error: err.message };
  }
}

export async function searchUsers(query: string) {
    if (!query || query.length < 2) return [];
    
    return prisma.user.findMany({
        where: {
            OR: [
                { fullName: { contains: query, mode: 'insensitive' } },
                { email: { contains: query, mode: 'insensitive' } }
            ]
        },
        select: {
            id: true,
            fullName: true,
            email: true
        },
        take: 10
    });
}
