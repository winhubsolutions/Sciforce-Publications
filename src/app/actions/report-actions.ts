"use server";

import prisma from "@/lib/prisma";

/**
 * Generate Article Report CSV
 */
export async function generateArticleReport(journalId: string) {
  const submissions = await prisma.submission.findMany({
    where: { journalId },
    include: {
      author: true,
      section: true,
      issue: {
        include: { volume: true }
      }
    },
    orderBy: { dateSubmitted: 'desc' }
  });

  const headers = [
    'ID',
    'Title',
    'Author',
    'Author Email',
    'Section',
    'Status',
    'Date Submitted',
    'Date Published',
    'Volume',
    'Issue',
    'DOI',
    'Keywords'
  ];

  const rows = submissions.map(sub => [
    sub.id,
    `"${sub.title.replace(/"/g, '""')}"`,
    `"${sub.author.fullName}"`,
    sub.author.email,
    sub.section?.title || '',
    sub.status,
    sub.dateSubmitted.toISOString().split('T')[0],
    sub.datePublished?.toISOString().split('T')[0] || '',
    sub.issue?.volume?.number || '',
    sub.issue?.number || '',
    sub.doi || '',
    `"${sub.keywords.join(', ')}"`
  ]);

  const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  return csv;
}

/**
 * Generate Review Report CSV
 */
export async function generateReviewReport(journalId: string) {
  const reviews = await prisma.reviewAssignment.findMany({
    where: {
      submission: { journalId }
    },
    include: {
      reviewer: true,
      submission: {
        include: { author: true }
      }
    },
    orderBy: { dateAssigned: 'desc' }
  });

  const headers = [
    'Review ID',
    'Submission ID',
    'Submission Title',
    'Reviewer Name',
    'Reviewer Email',
    'Status',
    'Recommendation',
    'Date Assigned',
    'Date Completed',
    'Review Method',
    'Score'
  ];

  const rows = reviews.map(review => [
    review.id,
    review.submissionId,
    `"${review.submission.title.replace(/"/g, '""')}"`,
    `"${review.reviewer.fullName}"`,
    review.reviewer.email,
    review.status,
    review.recommendation || '',
    review.dateAssigned.toISOString().split('T')[0],
    review.dateCompleted?.toISOString().split('T')[0] || '',
    review.reviewMethod,
    review.score || ''
  ]);

  const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  return csv;
}

/**
 * Generate Usage Stats Report CSV
 */
export async function generateUsageReport(journalId: string, startDate?: Date, endDate?: Date) {
  const where: any = { journalId };
  
  if (startDate || endDate) {
    where.date = {};
    if (startDate) where.date.gte = startDate;
    if (endDate) where.date.lte = endDate;
  }

  const stats = await prisma.usageStat.findMany({
    where,
    include: {
      submission: true
    },
    orderBy: { date: 'desc' }
  });

  const headers = [
    'Date',
    'Type',
    'Submission ID',
    'Submission Title',
    'Country',
    'City',
    'IP'
  ];

  const rows = stats.map(stat => [
    stat.date.toISOString().split('T')[0],
    stat.type,
    stat.submissionId || '',
    stat.submission ? `"${stat.submission.title.replace(/"/g, '""')}"` : '',
    stat.country || '',
    stat.city || '',
    stat.ip || ''
  ]);

  const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  return csv;
}
