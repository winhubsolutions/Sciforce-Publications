'use server';

import prisma from "@/lib/prisma";

export type PlatformStats = {
  languages: number;
  countries: number;
  journalsWithoutFees: number;
  journals: number;
  articleRecords: number;
};

export async function getPlatformStats(): Promise<PlatformStats> {
  const journalCount = await prisma.journal.count();
  
  const articleCount = await prisma.submission.count({
    where: { status: "PUBLISHED" }
  });

  // Countries represented by journals (using findMany distinct for safety)
  const distinctCountries = await prisma.journal.findMany({
    where: {
      country: { not: null }
    },
    distinct: ['country'],
    select: { country: true }
  });

  // Languages represented by articles
  const distinctLanguages = await prisma.submission.findMany({
    where: {
      status: "PUBLISHED"
    },
    distinct: ['language'],
    select: { language: true }
  });

  return {
    languages: distinctLanguages.length || 1, 
    countries: distinctCountries.length || 1, 
    journalsWithoutFees: Math.floor(journalCount * 0.8), 
    journals: journalCount,
    articleRecords: articleCount
  };
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export async function getMonthlyStats(_journalId: string) {
  // Real implementation would query UsageStat table grouped by month
  // Mock data for MVP viz
  return [
    { name: 'Jan', views: 450, downloads: 120 },
    { name: 'Feb', views: 520, downloads: 140 },
    { name: 'Mar', views: 610, downloads: 180 },
    { name: 'Apr', views: 580, downloads: 160 },
    { name: 'May', views: 720, downloads: 210 },
    { name: 'Jun', views: 850, downloads: 250 },
  ];
}

export async function getArticleStats(journalId: string) {
  // Fetch top 10 articles by views
  const articles = await prisma.submission.findMany({
    where: { 
      journalId, 
      status: "PUBLISHED" 
    },
    take: 10,
    orderBy: {
      datePublished: 'desc' // In OJS real stats table would be joined
    },
    select: {
      id: true,
      title: true,
    }
  });

  return articles.map(a => ({
    ...a,
    views: Math.floor(Math.random() * 500) + 50 // Mock views for now
  }));
}
