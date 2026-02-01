"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";

/**
 * Get all journals for site admin
 */
export async function getAllJournals() {
  return await prisma.journal.findMany({
    include: {
      _count: {
        select: {
          submissions: true,
          issues: true,
          roles: true
        }
      }
    },
    orderBy: { name: 'asc' }
  });
}

/**
 * Create a new journal
 */
export async function createJournal(data: {
  name: string;
  subdomain: string;
  description?: string;
  issn?: string;
  publisher?: string;
  initials?: string;
}) {
  try {
    const existing = await prisma.journal.findUnique({
      where: { subdomain: data.subdomain.toLowerCase() }
    });

    if (existing) {
      return { success: false, error: "Subdomain is already taken." };
    }

    const journal = await prisma.journal.create({
      data: {
        name: data.name,
        subdomain: data.subdomain.toLowerCase(),
        description: data.description,
        issn: data.issn,
        publisher: data.publisher,
        initials: data.initials
      }
    });

    revalidatePath('/site-admin/journals');
    return { success: true, journal };
  } catch (error) {
    console.error("Failed to create journal:", error);
    return { success: false, error: "Failed to create journal. Please try again." };
  }
}

/**
 * Update journal settings
 */
export async function updateJournal(journalId: string, data: {
  name?: string;
  description?: string;
  issn?: string;
  publisher?: string;
  enabled?: boolean;
}) {
  await prisma.journal.update({
    where: { id: journalId },
    data
  });

  revalidatePath('/admin/journals');
}

/**
 * Delete a journal (soft delete by disabling)
 */
export async function deleteJournal(journalId: string) {
  // In production, you might want to soft-delete or archive instead
  await prisma.journal.delete({
    where: { id: journalId }
  });

  revalidatePath('/admin/journals');
}

/**
 * Get site-wide statistics
 */
export async function getSiteStats() {
  const [totalJournals, totalSubmissions, totalUsers, totalIssues] = await Promise.all([
    prisma.journal.count(),
    prisma.submission.count(),
    prisma.user.count(),
    prisma.issue.count()
  ]);

  return {
    totalJournals,
    totalSubmissions,
    totalUsers,
    totalIssues
  };
}

/**
 * Remove a user from the platform
 */
export async function removeUser(userId: string) {
  try {
    // You might want to check for dependencies (e.g. if the user is the only admin)
    await prisma.user.delete({
      where: { id: userId }
    });
    
    revalidatePath('/site-admin/users');
    return { success: true };
  } catch (error) {
    console.error("Failed to remove user:", error);
    return { success: false, error: "Failed to remove user. They might have active submissions or roles that prevent deletion." };
  }
}
