"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export interface Author {
  name: string;
  email: string;
  role: string;
  primary?: boolean;
  affiliation?: string;
  country?: string;
}

export async function getPublishedIssues(journalId: string) {
  return prisma.issue.findMany({
    where: { journalId },
    orderBy: [{ year: 'desc' }, { number: 'desc' }],
    include: {
        volume: true
    }
  });
}

export async function scheduleSubmission(submissionId: string, issueId: string) {
  // In OJS, this sets the 'issueId' on the submission and changes status to SCHEDULED or PUBLISHED
  // depending on if the issue is published.
  
  await prisma.submission.update({
    where: { id: submissionId },
    data: {
        issueId: issueId,
        status: "ACCEPTED",
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        stage: "PRODUCTION" as any
    }
  });

  await prisma.auditLog.create({
    data: {
      submissionId,
      action: "SUBMISSION_SCHEDULED",
      details: `Submission scheduled for issue ID: ${issueId}`
    }
  });

  revalidatePath(`/dashboard/editor/submission/${submissionId}`);
}

export async function updatePublicationMetadata(submissionId: string, data: {
  issueId?: string | null;
  sectionId?: string;
  pages?: string;
  urlPath?: string;
  datePublished?: string;
  coverImage?: string;
  coverImageAltText?: string;
  // Title & Abstract
  prefix?: string;
  title?: string;
  subtitle?: string;
  abstract?: string;
  keywords?: string; // Comma separated
  subjects?: string; // Comma separated
  disciplines?: string; // Comma separated
  languages?: string; // Comma separated
  agencies?: string; // Comma separated
  // Permissions & Disclosure
  copyrightHolder?: string;
  copyrightYear?: string;
  licenseUrl?: string;
  // References
  citations?: string;
  status?: "PUBLISHED" | "SCHEDULED" | "UNSCHEDULED";
}) {
  try {
    const updateData: Record<string, unknown> = {};
    if (data.issueId !== undefined) updateData.issueId = data.issueId;
    if (data.sectionId !== undefined) updateData.sectionId = data.sectionId;
    if (data.pages !== undefined) updateData.pages = data.pages;
    if (data.urlPath !== undefined) updateData.urlPath = data.urlPath;
    if (data.datePublished !== undefined) updateData.datePublished = data.datePublished ? new Date(data.datePublished) : null;
    if (data.coverImage !== undefined) updateData.coverImage = data.coverImage;
    if (data.coverImageAltText !== undefined) updateData.coverImageAltText = data.coverImageAltText;
    
    if (data.prefix !== undefined) updateData.prefix = data.prefix;
    if (data.title !== undefined) updateData.title = data.title;
    if (data.subtitle !== undefined) updateData.subtitle = data.subtitle;
    if (data.abstract !== undefined) updateData.abstract = data.abstract;
    
    if (data.keywords !== undefined) {
         updateData.keywords = data.keywords.split(',').map(k => k.trim()).filter(k => k);
    }
    if (data.subjects !== undefined) {
         updateData.subjects = data.subjects.split(',').map(k => k.trim()).filter(k => k);
    }
    if (data.disciplines !== undefined) {
         updateData.disciplines = data.disciplines.split(',').map(k => k.trim()).filter(k => k);
    }
    if (data.languages !== undefined) {
         updateData.languages = data.languages.split(',').map(k => k.trim()).filter(k => k);
    }
    if (data.agencies !== undefined) {
         updateData.agencies = data.agencies.split(',').map(k => k.trim()).filter(k => k);
    }
    
    if (data.copyrightHolder !== undefined) updateData.copyrightHolder = data.copyrightHolder;
    if (data.copyrightYear !== undefined) updateData.copyrightYear = data.copyrightYear;
    if (data.licenseUrl !== undefined) updateData.licenseUrl = data.licenseUrl;
    
    if (data.citations !== undefined) updateData.citations = data.citations;
    
    // If issueId is explicitly set to null, handle unscheduling logic if needed
    // Otherwise update simply proceeds
 
    const submission = await prisma.submission.update({
      where: { id: submissionId },
      data: updateData as any,
    });
 
    revalidatePath(`/dashboard/editor/submission/${submissionId}`);
    return { success: true, submission };
  } catch (error) {
    console.error("Error updating publication metadata:", error);
    return { success: false, error: "Failed to update publication metadata" };
  }
}

export async function unscheduleSubmission(submissionId: string) {
    try {
        await prisma.submission.update({
            where: { id: submissionId },
            data: {
                issueId: null,
                // Status mapping: OJS often reverts to 'Production' stage status which corresponds to ACCEPTED or similar
                status: "ACCEPTED" 
            }
        });
        revalidatePath(`/dashboard/editor/submission/${submissionId}`);
        return { success: true };
    } catch (error) {
        console.error("Error unscheduling submission:", error);
        return { success: false, error: "Failed to unschedule submission" };
    }
}

export async function getPublicationData(submissionId: string) {
    const submission = await prisma.submission.findUnique({
        where: { id: submissionId },
        include: {
            issue: {
                include: { volume: true }
            },
            section: true,
            journal: {
                include: {
                    sections: true,
                    issues: {
                        orderBy: { datePublished: 'desc' },
                        include: { volume: true }
                    }
                }
            }
        }
    });
    return submission;
}

export async function updatePublicationContributors(submissionId: string, contributors: Author[]) {
    try {
        await prisma.submission.update({
            where: { id: submissionId },
            data: {
                authorsJson: contributors as any // Prisma JSON field needs casting or ignore
            }
        });

        await prisma.auditLog.create({
            data: {
                submissionId,
                action: "CONTRIBUTORS_UPDATED",
                details: `Updated ${contributors.length} contributors.`
            }
        });

        revalidatePath(`/dashboard/editor/submission/${submissionId}`);
        return { success: true };
    } catch (error) {
        console.error("Error updating contributors:", error);
        return { success: false, error: "Failed to update contributors" };
    }
}
export async function updateSubmissionDoi(submissionId: string, doi: string) {
    try {
        await prisma.submission.update({
            where: { id: submissionId },
            data: { doi }
        });

        await prisma.auditLog.create({
            data: {
                submissionId,
                action: "DOI_ASSIGNED",
                details: `DOI assigned: ${doi}`
            }
        });

        revalidatePath(`/dashboard/editor/submission/${submissionId}`);
        return { success: true };
    } catch (error) {
        console.error("Error updating DOI:", error);
        return { success: false, error: "Failed to update DOI" };
    }
}
