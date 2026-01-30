"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function getStaticPages(journalId: string) {
  return await prisma.staticPage.findMany({
    where: { journalId },
    orderBy: { createdAt: 'asc' }
  });
}

export async function saveStaticPage(journalId: string, data: { 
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
  const existing = await prisma.staticPage.findUnique({
    where: {
      journalId_path: {
        journalId,
        path: data.path
      }
    }
  });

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
    await prisma.staticPage.create({
      data: {
        journalId,
        path: data.path,
        ...pageData
      }
    });
  }

  revalidatePath(`/dashboard/editor/settings/website`);
}

export async function deleteStaticPage(id: string) {
  await prisma.staticPage.delete({
    where: { id }
  });
  revalidatePath(`/dashboard/editor/settings/website`);
}
