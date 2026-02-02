"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";

/* eslint-disable @typescript-eslint/no-explicit-any */

export async function getReviewForms(journalId: string) {
  return (prisma as any).reviewForm.findMany({
    where: { journalId },
    include: { elements: { orderBy: { order: 'asc' } } },
    orderBy: { createdAt: 'desc' }
  });
}

export async function createReviewForm(journalId: string, data: { title: string, description?: string }) {
  const form = await (prisma as any).reviewForm.create({
    data: {
      journalId,
      title: data.title,
      description: data.description
    }
  });
  revalidatePath(`/dashboard/editor/settings/workflow`);
  return form;
}

export async function updateReviewForm(id: string, data: { title?: string, description?: string, isActive?: boolean }) {
  await (prisma as any).reviewForm.update({
    where: { id },
    data
  });
  revalidatePath(`/dashboard/editor/settings/workflow`);
}

export async function deleteReviewForm(id: string) {
  await (prisma as any).reviewForm.delete({
    where: { id }
  });
  revalidatePath(`/dashboard/editor/settings/workflow`);
}

export async function addFormElement(formId: string, data: { type: string, question: string, isRequired?: boolean, options?: string, order?: number }) {
  await (prisma as any).reviewFormElement.create({
    data: {
      formId,
      ...data
    }
  });
  revalidatePath(`/dashboard/editor/settings/workflow`);
}

export async function updateFormElement(id: string, data: any) {
  await (prisma as any).reviewFormElement.update({
    where: { id },
    data
  });
  revalidatePath(`/dashboard/editor/settings/workflow`);
}

export async function deleteFormElement(id: string) {
  await (prisma as any).reviewFormElement.delete({
    where: { id }
  });
  revalidatePath(`/dashboard/editor/settings/workflow`);
}

export async function submitFormResponses(assignmentId: string, responses: { elementId: string, value: string }[]) {
  // Use a transaction to ensure all or nothing
  await (prisma as any).$transaction(
    responses.map(r => (prisma as any).reviewFormResponse.upsert({
      where: {
        assignmentId_elementId: {
          assignmentId,
          elementId: r.elementId
        }
      },
      update: { value: r.value },
      create: {
        assignmentId,
        elementId: r.elementId,
        value: r.value
      }
    }))
  );
}
