"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { requireJournalPermission, requireSiteAdmin } from "@/lib/permissions";
import { Role, StaticPage } from "@prisma/client";

export async function getStaticPages(journalId?: string) {
  // Static pages are public
  // if (journalId) {
  //   await requireJournalPermission(journalId, [Role.ADMIN, Role.EDITOR]);
  // } else {
  //   await requireSiteAdmin();
  // }

  if (journalId) {
    return await prisma.staticPage.findMany({
      where: { journalId },
      orderBy: { createdAt: 'asc' }
    });
  } else {
    try {
      // Try standard way first
      return await prisma.staticPage.findMany({
        where: { 
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          journalId: { equals: null as any } 
        },
        orderBy: { createdAt: 'asc' }
      });
    } catch (_e) {
      console.warn("Prisma Client schema mismatch detected, falling back to raw query for site-wide pages.");
      // Fallback for stale client that thinks journalId is required
      return await prisma.$queryRaw<StaticPage[]>`SELECT * FROM "StaticPage" WHERE "journalId" IS NULL ORDER BY "createdAt" ASC`;
    }
  }
}

export async function saveStaticPage(journalId: string | undefined, data: { 
  path: string, 
  title: string, 
  content: string,
  metaDescription?: string,
  keywords?: string,
  isNoIndex?: boolean,
  showInSitemap?: boolean,
  headerImage?: string,
  showHeaderImage?: boolean
}) {
  if (journalId) {
    await requireJournalPermission(journalId, [Role.ADMIN]);
  } else {
    await requireSiteAdmin();
  }

  // Check existence using explicit null check to avoid Prisma errors
  let existing;
  
  if (journalId) {
     existing = await prisma.staticPage.findFirst({
        where: {
            journalId: journalId,
            path: data.path
        }
     });
  } else {
     try {
        existing = await prisma.staticPage.findFirst({
            where: {
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                journalId: { equals: null as any },
                path: data.path
            }
        });
     } catch (_e) {
        // Fallback for stale client
        const raw = await prisma.$queryRaw<StaticPage[]>`SELECT * FROM "StaticPage" WHERE "journalId" IS NULL AND "path" = ${data.path} LIMIT 1`;
        existing = raw[0];
     }
  }

  const pageData = {
    title: data.title,
    content: data.content,
    metaDescription: data.metaDescription,
    keywords: data.keywords,
    isNoIndex: data.isNoIndex ?? false,
    showInSitemap: data.showInSitemap ?? true,
    headerImage: data.headerImage,
    showHeaderImage: data.showHeaderImage ?? false
  };

  if (existing) {
    await prisma.staticPage.update({
      where: { id: existing.id },
      data: pageData
    });
  } else {
    try {
        await prisma.staticPage.create({
            data: {
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                journalId: (journalId || null) as any, // Explicit null if undefined
                path: data.path,
                ...pageData
            }
        });
    } catch(e) {
        if (!journalId) {
            // If stale client failed on 'null', throwing is acceptable for now, 
            // alerting user to restart is better than complex raw insert.
            throw new Error("Application schema mismatch. Please restart the development server to apply database changes.");
        }
        throw e;
    }
  }

  revalidatePath(journalId ? `/dashboard/editor/settings/website` : `/site-admin/settings`);
}

export async function deleteStaticPage(id: string) {
  const page = await prisma.staticPage.findUnique({ where: { id } });
  if (!page) return;

  if (page.journalId) {
    await requireJournalPermission(page.journalId, [Role.ADMIN]);
  } else {
    await requireSiteAdmin();
  }

  await prisma.staticPage.delete({
    where: { id }
  });
  revalidatePath(page.journalId ? `/dashboard/editor/settings/website` : `/site-admin/settings`);
}
