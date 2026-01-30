"use server";

import prisma from "@/lib/prisma";

export interface SearchFilters {
  query?: string;
  author?: string;
  dateFrom?: string;
  dateTo?: string;
}

export async function searchSubmissions(journalId: string, filters: SearchFilters) {
  const { query, author, dateFrom, dateTo } = filters;

  const whereClause: any = {
    journalId,
    status: "PUBLISHED", // Only search published articles
  };

  // 1. Text Search (Title, Abstract, Keywords)
  if (query) {
    whereClause.OR = [
      { title: { contains: query, mode: "insensitive" } },
      { abstract: { contains: query, mode: "insensitive" } },
      // PostgreSQL doesn't easily support case-insensitive array search without native raw queries or extensions, 
      // so for now we stick to title/abstract for the main query.
    ];
  }

  // 2. Author Search
  if (author) {
    whereClause.author = {
      fullName: { contains: author, mode: "insensitive" }
    };
  }

  // 3. Date Range
  if (dateFrom || dateTo) {
    whereClause.datePublished = {};
    if (dateFrom) whereClause.datePublished.gte = new Date(dateFrom);
    if (dateTo) whereClause.datePublished.lte = new Date(dateTo);
  }

  const results = await prisma.submission.findMany({
    where: whereClause,
    include: {
      author: {
        select: { fullName: true, affiliation: true }
      },
      issue: {
        select: { number: true, year: true, volume: { select: { number: true } } }
      },
      files: {
        where: { type: "MANUSCRIPT", fileStage: "GALLEY" },
        take: 1
      }
    },
    orderBy: {
      datePublished: 'desc'
    }
  });

  return results;
}
