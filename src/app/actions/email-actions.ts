"use server";

/* eslint-disable @typescript-eslint/no-explicit-any */

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function getEmailTemplates(journalId: string) {
  return (prisma as any).emailTemplate.findMany({
    where: { journalId },
    orderBy: { key: 'asc' }
  });
}

export async function updateEmailTemplate(id: string, data: { subject: string, body: string }) {
  await (prisma as any).emailTemplate.update({
    where: { id },
    data: {
      subject: data.subject,
      body: data.body,
      isCustom: true
    }
  });

  revalidatePath(`/dashboard/editor/settings/workflow`);
  return { success: true };
}

export async function resetEmailTemplate(id: string) {
  const current = await (prisma as any).emailTemplate.findUnique({ where: { id } });
  if (!current) return { success: false, error: "Template not found" };

  const defaults: Record<string, { subject: string, body: string }> = {
    "SUBMISSION_ACK": {
      subject: "Submission Received: {$submissionTitle}", 
      body: "Dear {$authorName},\n\nThank you for submitting your manuscript, \"{$submissionTitle}\", to {$journalName}. You can track your submission progress at the link below.\n\nBest regards,\nEditorial Office"
    },
    "REVIEW_REQUEST": {
      subject: "Review Invitation: {$submissionTitle}", 
      body: "Dear {$reviewerName},\n\nI believe your expertise would be valuable for reviewing the manuscript \"{$submissionTitle}\". Please let us know if you can complete this review within 14 days.\n\nSincerely,\n{$editorName}"
    },
    "DECISION_ACCEPT": {
      subject: "Acceptance Notice: {$submissionTitle}", 
      body: "Dear {$authorName},\n\nWe are pleased to inform you that your manuscript, \"{$submissionTitle}\", has been accepted for publication in {$journalName}.\n\nCongratulations!"
    },
    "DECISION_REVISIONS": {
      subject: "Revisions Required: {$submissionTitle}", 
      body: "Dear {$authorName},\n\nOur editorial team has reviewed your manuscript, \"{$submissionTitle}\". We believe it has potential but requires revisions based on the reviewer comments provided below.\n\nPlease submit your revised manuscript within 30 days.\n\nSincerely,\n{$editorName}"
    },
    "DECISION_RESUBMIT": {
      subject: "Resubmit for Review: {$submissionTitle}", 
      body: "Dear {$authorName},\n\nThank you for submitting \"{$submissionTitle}\" to {$journalName}. After initial review, the editors have decided that the manuscript requires major revisions and must be resubmitted for a new round of peer review if you wish to proceed.\n\nBest regards,\n{$editorName}"
    },
    "DECISION_DECLINE": {
      subject: "Editorial Decision: {$submissionTitle}", 
      body: "Dear {$authorName},\n\nThank you for giving us the opportunity to consider your manuscript, \"{$submissionTitle}\". Unfortunately, after careful review, we are unable to accept it for publication in {$journalName} at this time.\n\nWe wish you the best of luck with your research.\n\nSincerely,\n{$editorName}"
    }
  };

  const defaultValues = defaults[current.key];
  if (!defaultValues) return { success: false, error: "Default not found for this key" };

  await (prisma as any).emailTemplate.update({
    where: { id },
    data: {
      subject: defaultValues.subject,
      body: defaultValues.body,
      isCustom: false
    }
  });

  revalidatePath(`/dashboard/editor/settings/workflow`);
  return { success: true };
}


export async function getEmailLogs(journalId: string) {
  return (prisma as any).emailLog.findMany({
    where: { journalId },
    orderBy: { createdAt: 'desc' },
    take: 50
  });
}

export async function initializeTemplates(journalId: string) {
    const existing = await (prisma as any).emailTemplate.count({ where: { journalId } });
    if (existing > 0) return { success: true, count: existing };

    const defaults = [
        { 
            key: "SUBMISSION_ACK", 
            name: "Submission Acknowledgment", 
            subject: "Submission Received: {$submissionTitle}", 
            body: "Dear {$authorName},\n\nThank you for submitting your manuscript, \"{$submissionTitle}\", to {$journalName}. You can track your submission progress at the link below.\n\nBest regards,\nEditorial Office"
        },
        { 
            key: "REVIEW_REQUEST", 
            name: "Reviewer Invitation", 
            subject: "Review Invitation: {$submissionTitle}", 
            body: "Dear {$reviewerName},\n\nI believe your expertise would be valuable for reviewing the manuscript \"{$submissionTitle}\". Please let us know if you can complete this review within 14 days.\n\nSincerely,\n{$editorName}"
        },
        { 
            key: "DECISION_ACCEPT", 
            name: "Decision: Accept", 
            subject: "Acceptance Notice: {$submissionTitle}", 
            body: "Dear {$authorName},\n\nWe are pleased to inform you that your manuscript, \"{$submissionTitle}\", has been accepted for publication in {$journalName}.\n\nCongratulations!"
        },
        { 
            key: "DECISION_REVISIONS", 
            name: "Decision: Revisions Required", 
            subject: "Revisions Required: {$submissionTitle}", 
            body: "Dear {$authorName},\n\nOur editorial team has reviewed your manuscript, \"{$submissionTitle}\". We believe it has potential but requires revisions based on the reviewer comments provided below.\n\nPlease submit your revised manuscript within 30 days.\n\nSincerely,\n{$editorName}"
        },
        { 
            key: "DECISION_RESUBMIT", 
            name: "Decision: Resubmit for Review", 
            subject: "Resubmit for Review: {$submissionTitle}", 
            body: "Dear {$authorName},\n\nThank you for submitting \"{$submissionTitle}\" to {$journalName}. After initial review, the editors have decided that the manuscript requires major revisions and must be resubmitted for a new round of peer review if you wish to proceed.\n\nBest regards,\n{$editorName}"
        },
        { 
            key: "DECISION_DECLINE", 
            name: "Decision: Decline", 
            subject: "Editorial Decision: {$submissionTitle}", 
            body: "Dear {$authorName},\n\nThank you for giving us the opportunity to consider your manuscript, \"{$submissionTitle}\". Unfortunately, after careful review, we are unable to accept it for publication in {$journalName} at this time.\n\nWe wish you the best of luck with your research.\n\nSincerely,\n{$editorName}"
        }
    ];

    await (prisma as any).emailTemplate.createMany({
        data: defaults.map(d => ({ ...d, journalId }))
    });

    revalidatePath(`/dashboard/editor/settings/workflow`);
    return { success: true, count: defaults.length };
}

export async function getAndPopulateTemplate(journalId: string, templateKey: string, variables: Record<string, string>) {
  const template = await (prisma as any).emailTemplate.findUnique({
    where: {
        journalId_key: {
            journalId,
            key: templateKey
        }
    }
  });

  if (!template) return null;

  let body = template.body;
  let subject = template.subject;

  Object.entries(variables).forEach(([key, value]) => {
    const placeholder = `{$${key}}`;
    body = body.split(placeholder).join(value || "");
    subject = subject.split(placeholder).join(value || "");
  });

  return {
    subject,
    body
  };
}
export async function submitContactForm(formData: FormData) {
  const firstName = formData.get("firstName") as string;
  const lastName = formData.get("lastName") as string | null;
  const email = formData.get("email") as string;
  const subject = formData.get("subject") as string;
  const message = formData.get("message") as string;

  if (!firstName || !email || !message) {
    return {
      success: false,
      error: "Please fill in all required fields.",
    };
  }

  // Example: store message (adjust model/table name if needed)
  await (prisma as any).contactMessage.create({
    data: {
      firstName,
      lastName,
      email,
      subject,
      message,
    },
  });

  return { success: true };
}

