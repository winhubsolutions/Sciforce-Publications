"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";

/**
 * Update general website branding and settings
 */
export async function updateWebsiteSettings(journalId: string, data: {
  logoUrl?: string;
  faviconUrl?: string;
  footerContent?: string;
  primaryColor?: string;
  accentColor?: string;
  headingFont?: string;
  bodyFont?: string;
  twitterUrl?: string;
  facebookUrl?: string;
  linkedinUrl?: string;
  instagramUrl?: string;
  themeSettings?: Record<string, unknown>;
}) {
  await prisma.journal.update({
    where: { id: journalId },
    data: {
      logoUrl: data.logoUrl,
      faviconUrl: data.faviconUrl,
      footerContent: data.footerContent,
      primaryColor: data.primaryColor,
      accentColor: data.accentColor,
      headingFont: data.headingFont,
      bodyFont: data.bodyFont,
      twitterUrl: data.twitterUrl,
      facebookUrl: data.facebookUrl,
      linkedinUrl: data.linkedinUrl,
      instagramUrl: data.instagramUrl,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      themeSettings: data.themeSettings as any,
    }
  });

  revalidatePath(`/dashboard/editor/settings`);
  return { success: true };
}

/**
 * Navigation Menu Actions
 */
export async function getNavigationItems(journalId: string) {
  return await prisma.navigationMenuItem.findMany({
    where: { journalId },
    orderBy: { order: 'asc' },
    include: {
      page: {
        select: {
          title: true,
          path: true,
        }
      }
    }
  });
}

export async function saveNavigationItem(journalId: string, data: {
  id?: string;
  label: string;
  url?: string;
  pageId?: string;
  parentId?: string;
  type?: string;
  order?: number;
}) {
  // Validate parentId if provided
  let validatedParentId: string | null = null;
  
  if (data.parentId && data.parentId.trim() !== '') {
    const parentExists = await prisma.navigationMenuItem.findUnique({
      where: { id: data.parentId }
    });
    
    if (parentExists) {
      validatedParentId = data.parentId;
    }
  }

  // Validate pageId if provided
  let validatedPageId: string | null = null;
  
  if (data.pageId && data.pageId.trim() !== '') {
    const pageExists = await prisma.staticPage.findUnique({
      where: { id: data.pageId }
    });
    
    if (pageExists) {
      validatedPageId = data.pageId;
    }
  }

  if (data.id) {
    await prisma.navigationMenuItem.update({
      where: { id: data.id },
      data: {
        label: data.label,
        url: data.url || null,
        pageId: validatedPageId,
        parentId: validatedParentId,
        type: data.type || "PRIMARY",
        order: data.order ?? 0,
      }
    });
  } else {
    await prisma.navigationMenuItem.create({
      data: {
        journalId,
        label: data.label,
        url: data.url || null,
        pageId: validatedPageId,
        parentId: validatedParentId,
        type: data.type || "PRIMARY",
        order: data.order ?? 0,
      }
    });
  }

  revalidatePath(`/dashboard/editor/settings`);
  return { success: true };
}

export async function deleteNavigationItem(id: string) {
  await prisma.navigationMenuItem.delete({
    where: { id }
  });

  revalidatePath(`/dashboard/editor/settings`);
  return { success: true };
}

export async function updateNavigationOrder(items: { id: string, order: number }[]) {
  // Use a transaction for batch update
  await prisma.$transaction(
    items.map(item => 
      prisma.navigationMenuItem.update({
        where: { id: item.id },
        data: { order: item.order }
      })
    )
  );

  revalidatePath(`/dashboard/editor/settings`);
  return { success: true };
}
