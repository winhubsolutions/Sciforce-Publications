"use server";

import prisma from "@/lib/prisma";

/**
 * Get recommended articles by same author
 */
export async function getRecommendedByAuthor(submissionId: string, limit: number = 5) {
  const submission = await prisma.submission.findUnique({
    where: { id: submissionId },
    select: { authorId: true, journalId: true }
  });

  if (!submission) return [];

  return await prisma.submission.findMany({
    where: {
      journalId: submission.journalId,
      authorId: submission.authorId,
      id: { not: submissionId },
      status: 'PUBLISHED',
      datePublished: { not: null }
    },
    include: {
      author: true,
      issue: {
        include: { volume: true }
      }
    },
    orderBy: { datePublished: 'desc' },
    take: limit
  });
}

/**
 * Get recommended articles by keyword similarity
 */
export async function getRecommendedBySimilarity(submissionId: string, limit: number = 5) {
  const submission = await prisma.submission.findUnique({
    where: { id: submissionId },
    select: { keywords: true, journalId: true, sectionId: true }
  });

  if (!submission || submission.keywords.length === 0) return [];

  // Find articles with overlapping keywords
  const related = await prisma.submission.findMany({
    where: {
      journalId: submission.journalId,
      id: { not: submissionId },
      status: 'PUBLISHED',
      datePublished: { not: null },
      OR: submission.keywords.map(keyword => ({
        keywords: { has: keyword }
      }))
    },
    include: {
      author: true,
      issue: {
        include: { volume: true }
      }
    },
    orderBy: { datePublished: 'desc' },
    take: limit * 2 // Get more to filter by similarity score
  });

  // Calculate similarity scores
  const scored = related.map(article => {
    const overlap = article.keywords.filter(k => submission.keywords.includes(k)).length;
    const score = overlap / Math.max(submission.keywords.length, article.keywords.length);
    return { article, score };
  });

  // Sort by score and return top matches
  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(s => s.article);
}
