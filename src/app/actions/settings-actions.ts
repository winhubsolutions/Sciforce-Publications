"use server";

/* eslint-disable @typescript-eslint/no-explicit-any */

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function updateJournalMasthead(journalId: string, data: { 
  name: string, 
  description: string, 
  issn: string, 
  publisher: string,
  initials: string,
  abbreviation: string,
  country: string,
  url: string,
  onlineIssn: string,
  printIssn: string,
  journalSummary: string,
  editorialTeam: string
}) {
  await prisma.journal.update({
    where: { id: journalId },
    data: {
      name: data.name,
      description: data.description,
      issn: data.issn,
      publisher: data.publisher,
      initials: data.initials,
      abbreviation: data.abbreviation,
      country: data.country,
      url: data.url,
      onlineIssn: data.onlineIssn,
      printIssn: data.printIssn,
      journalSummary: data.journalSummary,
      editorialTeam: data.editorialTeam
    }
  });

  revalidatePath(`/dashboard/editor/settings`);
}

export async function updateJournalContact(journalId: string, data: {
  contactName: string,
  contactEmail: string,
  contactPhone: string,
  contactAffiliation: string,
  contactAddress: string,
  supportName: string,
  supportEmail: string,
  supportPhone: string
}) {
  await prisma.journal.update({
    where: { id: journalId },
    data: {
      contactName: data.contactName,
      contactEmail: data.contactEmail,
      contactPhone: data.contactPhone,
      contactAffiliation: data.contactAffiliation,
      contactAddress: data.contactAddress,
      supportName: data.supportName,
      supportEmail: data.supportEmail,
      supportPhone: data.supportPhone
    }
  });

  revalidatePath(`/dashboard/editor/settings`);
}

export async function createSection(journalId: string, data: { title: string, abbrev: string }) {
  await prisma.section.create({
    data: {
      journalId,
      title: data.title,
      abbrev: data.abbrev
    }
  });

  revalidatePath(`/dashboard/editor/settings`);
}

export async function updateSection(sectionId: string, data: { title: string, abbrev: string }) {
  await prisma.section.update({
    where: { id: sectionId },
    data: {
      title: data.title,
      abbrev: data.abbrev
    }
  });

  revalidatePath(`/dashboard/editor/settings`);
}

export async function deleteSection(sectionId: string) {
  // Check if sections are in use? OJS usually prevents deleting if articles exist.
  const articleCount = await prisma.submission.count({
    where: { sectionId }
  });

  if (articleCount > 0) {
    throw new Error("Cannot delete section with existing submissions.");
  }

  await prisma.section.delete({
    where: { id: sectionId }
  });

  revalidatePath(`/dashboard/editor/settings`);
}

export async function updateJournalAccessSettings(journalId: string, accessSettings: any) {
  const journal = await prisma.journal.findUnique({
      where: { id: journalId },
      select: { settings: true }
  });
  
  const currentSettings = (journal?.settings as Record<string, any>) || {};
  const newSettings = { ...currentSettings, access: accessSettings }; 

  await prisma.journal.update({
      where: { id: journalId },
      data: {
          settings: newSettings
      }
  });

  revalidatePath(`/dashboard/editor/users`);
  return { success: true };
}
export async function updateJournalWorkflow(journalId: string, data: {
  authorGuidelines?: string,
  submissionChecklist?: string[],
  reviewerInstructions?: string
}) {
  await (prisma.journal as any).update({
    where: { id: journalId },
    data: {
      authorGuidelines: data.authorGuidelines,
      submissionChecklist: data.submissionChecklist,
      reviewerInstructions: data.reviewerInstructions
    }
  });

  revalidatePath(`/dashboard/editor/settings/workflow`);
  return { success: true };
}

export async function getJournalWorkflowSettings(journalId: string) {
  return (prisma.journal as any).findUnique({
    where: { id: journalId },
    select: {
      authorGuidelines: true,
      submissionChecklist: true,
      reviewerInstructions: true
    }
  });
}
