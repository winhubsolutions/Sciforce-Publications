"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";

// Track a view or download
export async function trackUsage(journalId: string, type: 'ABSTRACT_VIEW' | 'FILE_DOWNLOAD', submissionId?: string, fileId?: string) {
  // In a real app we'd get IP/City/Country from headers or helper
  await prisma.usageStat.create({
    data: {
      journalId,
      type,
      submissionId,
      fileId,
      ip: "127.0.0.1", // Anonymized
      country: "Unknown"
    }
  });
}

export async function getMonthlyStats(journalId: string) {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  // This is a simplified aggregation. In production do grouped queries.
  // We'll return last 6 months data for the graph
  
  const stats = [];
  for (let i = 0; i < 6; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const nextD = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
    
    const views = await prisma.usageStat.count({
      where: {
        journalId,
        type: "ABSTRACT_VIEW",
        date: { gte: d, lt: nextD }
      }
    });

    const downloads = await prisma.usageStat.count({
        where: {
          journalId,
          type: "FILE_DOWNLOAD",
          date: { gte: d, lt: nextD }
        }
      });

    stats.unshift({
        name: d.toLocaleString('default', { month: 'short' }),
        views,
        downloads
    });
  }

  return stats;
}

export async function getArticleStats(journalId: string) {
    // Top 10 articles by views
    const articles = await prisma.submission.findMany({
        where: { journalId, status: "PUBLISHED" },
        select: {
            id: true,
            title: true,
            _count: {
                select: { usageStats: { where: { type: "ABSTRACT_VIEW" } } }
            }
        },
        orderBy: {
            usageStats: { _count: 'desc' }
        },
        take: 10
    });

    return articles.map(a => ({
        id: a.id,
        title: a.title,
        views: a._count.usageStats
    }));
}
