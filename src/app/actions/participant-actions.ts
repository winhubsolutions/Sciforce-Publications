"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { Role, SubmissionStage } from "@prisma/client";

export async function getSubmissionParticipants(submissionId: string) {
  const assignments = await prisma.stageAssignment.findMany({
    where: { submissionId },
    include: {
      user: {
        select: {
          id: true,
          fullName: true,
          email: true
        }
      }
    },
    orderBy: {
      dateAssigned: 'asc'
    }
  });

  return assignments.map(a => ({
    id: a.id,
    userId: a.user.id,
    name: a.user.fullName,
    role: a.role,
    email: a.user.email,
    stageId: a.stageId
  }));
}

export async function assignParticipant(submissionId: string, userId: string, role: Role, stageId: SubmissionStage) {
  const assignment = await prisma.stageAssignment.upsert({
    where: {
      submissionId_userId_role_stageId: {
        submissionId,
        userId,
        role,
        stageId
      }
    },
    update: {},
    create: {
      submissionId,
      userId,
      role,
      stageId
    }
  });

  // Log the action
  await prisma.auditLog.create({
    data: {
      submissionId,
      action: "PARTICIPANT_ASSIGNED",
      userId,
      details: `${role} assigned to stage ${stageId}`
    }
  });

  revalidatePath(`/dashboard/editor/submission/${submissionId}`);
  return assignment;
}

export async function removeParticipant(assignmentId: string, submissionId: string) {
  const assignment = await prisma.stageAssignment.delete({
    where: { id: assignmentId }
  });

  // Log the action
  await prisma.auditLog.create({
    data: {
      submissionId: submissionId,
      action: "PARTICIPANT_REMOVED",
      userId: assignment.userId,
      details: `${assignment.role} removed from stage ${assignment.stageId}`
    }
  });

  revalidatePath(`/dashboard/editor/submission/${submissionId}`);
  return { success: true };
}

export async function notifyParticipant(userId: string, submissionId: string, message: string) {
  // In a real app, this would send an email. 
  // For now, we'll log it in the audit log.
  await prisma.auditLog.create({
    data: {
      submissionId,
      action: "PARTICIPANT_NOTIFIED",
      userId,
      details: `Notification sent: ${message}`
    }
  });

  return { success: true };
}

export async function getPotentialParticipants(journalId: string) {
  const users = await prisma.user.findMany({
    where: {
      roles: {
        some: { journalId }
      }
    },
    select: {
      id: true,
      fullName: true,
      email: true,
      roles: {
        where: { journalId },
        select: { role: true }
      }
    }
  });

  return users;
}
