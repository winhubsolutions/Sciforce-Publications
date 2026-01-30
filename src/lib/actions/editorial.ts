"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";

import { SubmissionStatus, ReviewStatus, Recommendation } from "@prisma/client";

export async function checkPlagiarism(submissionId: string) {
  // Mock API call to Turnitin/iThenticate
  const score = Math.floor(Math.random() * 25); // Random score 0-25%
  
  // @ts-expect-error - Prisma client generation sync
  await prisma.plagiarismCheck.create({
    data: {
      submissionId,
      score,
      provider: "iThenticate (Mock)",
      reportUrl: "https://example.com/mock-report",
    },
  });

  // Log in Audit Trail
  await prisma.auditLog.create({
    data: {
      submissionId,
      action: "PLAGIARISM_CHECKED",
      details: `Score: ${score}%`,
    },
  });

  return { success: true, score };
}

export async function registerDoi(submissionId: string) {
  const submission = await prisma.submission.findUnique({
    where: { id: submissionId },
    include: { journal: true },
  });

  if (!submission) throw new Error("Submission not found");
  if (!submission.journal.doiPrefix) throw new Error("Journal DOI prefix not set");

  // Mock Crossref registration logic
  const doi = `${submission.journal.doiPrefix}/${submission.id}`;
  
  await prisma.submission.update({
    where: { id: submissionId },
    data: { doi },
  });

  // Log in Audit Trail
  await prisma.auditLog.create({
    data: {
      submissionId,
      action: "DOI_REGISTERED",
      details: `DOI: ${doi}`,
    },
  });

  revalidatePath(`/${submission.journal.subdomain}/dashboard/editor/submission/${submissionId}`);
  return { success: true, doi };
}

export async function makeDecision(
  submissionId: string,
  editorId: string,
  decision: SubmissionStatus,
  comments: string
) {
  const submission = await prisma.submission.findUnique({
    where: { id: submissionId },
    include: { journal: true },
  });

  if (!submission) throw new Error("Submission not found");

  // 1. Update Submission status
  await prisma.submission.update({
    where: { id: submissionId },
    data: { status: decision },
  });

  // 2. Log Decison
  await prisma.decisionLog.create({
    data: {
      submissionId,
      editorId,
      decision,
      comments,
    },
  });

  // 3. Log in Audit Trail
  await prisma.auditLog.create({
    data: {
      submissionId,
      userId: editorId,
      action: "DECISION_MADE",
      details: `Decision: ${decision}`,
    },
  });

  revalidatePath(`/${submission.journal.subdomain}/dashboard/editor/submission/${submissionId}`);
  return { success: true };
}

export async function publishIssue(issueId: string) {
  const issue = await prisma.issue.findUnique({
    where: { id: issueId },
    include: { journal: true, articles: true },
  });

  if (!issue) throw new Error("Issue not found");

  // 1. Transition Issue to Published
  await prisma.issue.update({
    where: { id: issueId },
    data: { 
      isPublished: true, 
      datePublished: new Date() 
    },
  });

  // 2. Transition all assigned articles to PUBLISHED
  await prisma.submission.updateMany({
    where: { issueId: issueId, status: "ACCEPTED" },
    data: { 
      status: SubmissionStatus.PUBLISHED,
      datePublished: new Date() 
    },
  });

  // 3. Log in Audit Trail for issue
  await prisma.auditLog.create({
    data: {
      journalId: issue.journalId,
      action: "ISSUE_PUBLISHED",
      details: `Issue: ${issue.title || issue.number}`,
    },
  });

  revalidatePath(`/${issue.journal.subdomain}/dashboard/editor/issues`);
  return { success: true };
}

export async function submitReview(
  assignmentId: string,
  comments: string,
  score: number,
  recommendation: Recommendation
) {
  const assignment = await prisma.reviewAssignment.findUnique({
    where: { id: assignmentId },
    include: { submission: { include: { journal: true } } },
  });

  if (!assignment) throw new Error("Assignment not found");

  await prisma.reviewAssignment.update({
    where: { id: assignmentId },
    data: {
      comments,
      score,
      recommendation,
      status: ReviewStatus.COMPLETED,
      dateCompleted: new Date(),
    },
  });

  // Log in Audit Trail
  await prisma.auditLog.create({
    data: {
      submissionId: assignment.submissionId,
      userId: assignment.reviewerId,
      action: "REVIEW_COMPLETED",
      details: `Recommendation: ${recommendation}`,
    },
  });

  revalidatePath(`/${assignment.submission.journal.subdomain}/dashboard/reviewer`);
  return { success: true };
}

export async function getSubmissionLogs(submissionId: string) {
  return prisma.auditLog.findMany({
    where: { submissionId },
    include: {
      user: {
        select: {
          fullName: true,
          email: true
        }
      }
    },
    orderBy: { createdAt: 'desc' }
  });
}
