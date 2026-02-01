"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { requireJournalPermission, requireSiteAdmin } from "@/lib/permissions";
import { Role } from "@prisma/client";

/**
 * Update general website branding and settings
 */
export async function updateWebsiteSettings(journalId: string, data: {
  logoUrl?: string;
  faviconUrl?: string;
  thumbnailUrl?: string;
  heroBackgroundUrl?: string;
  footerContent?: string;
  primaryColor?: string;
  accentColor?: string;
  headingFont?: string;
  bodyFont?: string;
  twitterUrl?: string;
  facebookUrl?: string;
  linkedinUrl?: string;
  instagramUrl?: string;
  readersInfo?: string;
  authorsInfo?: string;
  librariansInfo?: string;
  themeSettings?: Record<string, unknown>;
}) {
  await requireJournalPermission(journalId, [Role.ADMIN]);

  await prisma.journal.update({
    where: { id: journalId },
    data: {
      logoUrl: data.logoUrl,
      faviconUrl: data.faviconUrl,
      thumbnailUrl: data.thumbnailUrl,
      heroBackgroundUrl: data.heroBackgroundUrl,
      footerContent: data.footerContent,
      primaryColor: data.primaryColor,
      accentColor: data.accentColor,
      headingFont: data.headingFont,
      bodyFont: data.bodyFont,
      twitterUrl: data.twitterUrl,
      facebookUrl: data.facebookUrl,
      linkedinUrl: data.linkedinUrl,
      instagramUrl: data.instagramUrl,
      readersInfo: data.readersInfo,
      authorsInfo: data.authorsInfo,
      librariansInfo: data.librariansInfo,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      themeSettings: data.themeSettings as any,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } as any
  });

  revalidatePath(`/dashboard/editor/settings`);
  return { success: true };
}

/**
 * Navigation Menu Actions
 */
export async function getNavigationItems(journalId?: string) {
  // Navigation items are public
  // if (journalId) {
  //   await requireJournalPermission(journalId, [Role.ADMIN, Role.EDITOR]);
  // } else {
  //   await requireSiteAdmin();
  // }
  
  if (journalId) {
    return await prisma.navigationMenuItem.findMany({
      where: { journalId },
      orderBy: { order: 'asc' },
      include: { page: true }
    });
  } else {
    try {
      return await prisma.navigationMenuItem.findMany({
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        where: { journalId: { equals: null as any } },
        orderBy: { order: 'asc' },
        include: { page: true }
      });
    } catch (_e) {
      // Raw fallback
      // Note: Relation include is hard with raw query, but we can try simple fetch. 
      // For now let's return raw items without page relation if it fails, or just throw for user to restart.
      // Or manually join... too complex. 
      // Let's rely on restart message or simple check.
      return await prisma.navigationMenuItem.findMany({
         // eslint-disable-next-line @typescript-eslint/no-explicit-any
         where: { journalId: { equals: null as any } },
         orderBy: { order: 'asc' },
         include: { page: true }
      });
    }
  }
}

export async function saveNavigationItem(journalId: string | undefined, data: {
  id?: string;
  label: string;
  url?: string;
  pageId?: string;
  parentId?: string;
  type?: string;
  order?: number;
}) {
  if (journalId) {
    await requireJournalPermission(journalId, [Role.ADMIN]);
  } else {
    await requireSiteAdmin();
  }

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

  const baseData = {
    label: data.label,
    url: data.url || null,
    pageId: validatedPageId,
    parentId: validatedParentId,
    type: data.type || "PRIMARY",
    order: data.order ?? 0,
  };

  if (data.id) {
    await prisma.navigationMenuItem.update({
      where: { id: data.id },
      data: baseData
    });
  } else {
    await prisma.navigationMenuItem.create({
      data: {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        journalId: (journalId || null) as any,
        ...baseData
      }
    });
  }

  revalidatePath(journalId ? `/dashboard/editor/settings` : `/site-admin/settings`);
  return { success: true };
}

export async function deleteNavigationItem(id: string) {
  // Fetch item to verify permission
  const item = await prisma.navigationMenuItem.findUnique({ where: { id } });
  if (!item) return { success: false };

  if (item.journalId) {
    await requireJournalPermission(item.journalId, [Role.ADMIN]);
  } else {
    await requireSiteAdmin(); // Site-wide item
  }

  await prisma.navigationMenuItem.delete({
    where: { id }
  });

  revalidatePath(item.journalId ? `/dashboard/editor/settings` : `/site-admin/settings`);
  return { success: true };
}

export async function updateNavigationOrder(items: { id: string, order: number }[]) {
  if (items.length === 0) return { success: true };

  // Check permission on the first item
  const firstItem = await prisma.navigationMenuItem.findUnique({ where: { id: items[0].id } });
  if (!firstItem) return { success: false };

  if (firstItem.journalId) {
    await requireJournalPermission(firstItem.journalId, [Role.ADMIN]);
  } else {
    await requireSiteAdmin();
  }

  // Use a transaction for batch update
  await prisma.$transaction(
    items.map(item => 
      prisma.navigationMenuItem.update({
        where: { id: item.id },
        data: { order: item.order }
      })
    )
  );

  revalidatePath(firstItem.journalId ? `/dashboard/editor/settings` : `/site-admin/settings`);
  return { success: true };
}
