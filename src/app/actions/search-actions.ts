'use server'

import prisma from "@/lib/prisma";
import { getRootDomain } from "@/lib/domain-utils";

export type SearchResult = {
  type: 'journal' | 'article';
  id: string;
  title: string;
  description?: string;
  url: string;
  journalName?: string;
  authors?: string;
  publisher?: string;
  datePublished?: Date | string | null;
  logoUrl?: string | null;
  subjects?: string[];
  journalId?: string;
  keywords?: string[];
}

export async function globalSearch(query: string = ""): Promise<SearchResult[]> {
  const isAll = !query || query.trim().length === 0;
  
  const journals = await prisma.journal.findMany({
    where: isAll ? {} : {
      OR: [
        { name: { contains: query, mode: 'insensitive' } },
        { description: { contains: query, mode: 'insensitive' } }
      ]
    },
    select: { 
      id: true, 
      name: true, 
      description: true, 
      subdomain: true, 
      logoUrl: true, 
      publisher: true, 
      country: true,
      categories: {
        select: { name: true }
      },
      volumes: {
        select: { year: true },
        take: 1,
        orderBy: { year: 'asc' }
      }
    },
    take: 10
  });

  const articles = await prisma.submission.findMany({
    where: {
      status: 'PUBLISHED',
      ...(isAll ? {} : {
        OR: [
          { title: { contains: query, mode: 'insensitive' } },
          { abstract: { contains: query, mode: 'insensitive' } }
        ]
      })
    },
    select: {
      id: true,
      title: true,
      abstract: true,
      datePublished: true,
      subjects: true,
      keywords: true,
      journalId: true,
      authorsJson: true,
      author: {
        select: {
          fullName: true
        }
      },
      journal: {
        select: {
          id: true,
          name: true,
          subdomain: true,
          publisher: true
        }
      }
    },
    orderBy: { datePublished: 'desc' },
    take: 20
  });

  // Use base domain from env for proper URL construction
  const baseDomain = getRootDomain();
  const protocol = process.env.NODE_ENV === 'production' ? 'https' : 'http';

  const journalResults: SearchResult[] = journals.map(j => ({
    type: 'journal',
    id: j.id,
    title: j.name,
    description: j.description || '',
    url: `${protocol}://${j.subdomain}.${baseDomain}`,
    logoUrl: j.logoUrl,
    publisher: j.publisher || 'Sciforce Publishing',
    datePublished: j.volumes?.[0]?.year ? new Date(j.volumes[0].year, 0, 1) : new Date(2026, 0, 1),
    subjects: j.categories.map(c => c.name)
  }));

  const articleResults: SearchResult[] = articles.map(a => {
    let authorsStr = a.author?.fullName || 'Unknown';
    if (a.authorsJson && Array.isArray(a.authorsJson)) {
      authorsStr = (a.authorsJson as unknown as { name?: string; fullName?: string }[]).map(au => au.name || au.fullName).join(', ');
    }

    return {
      type: 'article',
      id: a.id,
      title: a.title,
      description: a.abstract,
      url: `${protocol}://${a.journal.subdomain}.${baseDomain}/article/view/${a.id}`,
      journalName: a.journal.name,
      authors: authorsStr,
      publisher: a.journal.publisher || 'Sciforce Publishing',
      datePublished: a.datePublished ? a.datePublished.toISOString() : null,
      subjects: a.subjects,
      keywords: a.keywords,
      journalId: a.journalId
    };
  });

  return [...journalResults, ...articleResults];
}

// Legacy/Journal-specific search (restored)
export async function searchSubmissions(journalId: string, filters: { query: string; author: string; dateFrom: string; dateTo: string }) {
  const whereClause: Record<string, unknown> = {
    journalId,
    status: 'PUBLISHED',
  };

  if (filters.query) {
    whereClause.OR = [
      { title: { contains: filters.query, mode: 'insensitive' } },
      { abstract: { contains: filters.query, mode: 'insensitive' } },
      { keywords: { has: filters.query } } // Assuming keywords is an array of strings
    ];
  }

  if (filters.author) {
    whereClause.author = {
      fullName: { contains: filters.author, mode: 'insensitive' }
    };
  }

  if (filters.dateFrom) {
    whereClause.datePublished = {
      ...(whereClause.datePublished as Record<string, unknown>),
      gte: new Date(filters.dateFrom)
    };
  }

  if (filters.dateTo) {
    whereClause.datePublished = {
      ...(whereClause.datePublished as Record<string, unknown>),
      lte: new Date(filters.dateTo)
    };
  }

  const submissions = await prisma.submission.findMany({
    where: whereClause,
    include: {
      author: true,
      issue: {
        include: {
          volume: true
        }
      }
    },
    orderBy: {
      datePublished: 'desc'
    }
  });

  return submissions;
}

export async function getAllAvailableSubjects() {
  const [categories, articles] = await Promise.all([
    prisma.category.findMany({ select: { name: true }, distinct: ['name'] }),
    prisma.submission.findMany({ select: { subjects: true } })
  ]);

  const allSubjects = new Set<string>();
  categories.forEach(c => allSubjects.add(c.name));
  articles.forEach(a => {
    a.subjects?.forEach(s => allSubjects.add(s));
  });

  return Array.from(allSubjects).sort();
}
