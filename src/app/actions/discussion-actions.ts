"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { SubmissionStage } from "@prisma/client";

export async function createDiscussion(submissionId: string, data: {
  subject: string;
  message: string;
  participantIds: string[];
  stage: string;
}) {
  const discussion = await prisma.discussion.create({
    data: {
      submissionId,
      subject: data.subject,
      stage: data.stage as SubmissionStage,
      messages: {
        create: {
          userId: data.participantIds[0], // First participant is the creator
          message: data.message,
          attachments: []
        }
      },
      participants: {
        create: data.participantIds.map(userId => ({ userId }))
      }
    },
    include: {
      messages: {
        include: {
          user: {
            select: {
              id: true,
              fullName: true,
              email: true
            }
          }
        }
      },
      participants: {
        include: {
          user: {
            select: {
              id: true,
              fullName: true,
              email: true
            }
          }
        }
      }
    }
  });

  revalidatePath(`/dashboard/editor/submission/${submissionId}`);
  return discussion;
}

export async function addDiscussionMessage(discussionId: string, data: {
  userId: string;
  message: string;
  attachments?: string[];
}) {
  const message = await prisma.discussionMessage.create({
    data: {
      discussionId,
      userId: data.userId,
      message: data.message,
      attachments: data.attachments || []
    },
    include: {
      user: {
        select: {
          id: true,
          fullName: true,
          email: true
        }
      }
    }
  });

  const discussion = await prisma.discussion.findUnique({
    where: { id: discussionId },
    select: { submissionId: true }
  });

  if (discussion) {
    revalidatePath(`/dashboard/editor/submission/${discussion.submissionId}`);
  }

  return message;
}

export async function getSubmissionDiscussions(submissionId: string, stage?: string) {
  const discussions = await prisma.discussion.findMany({
    where: {
      submissionId,
      ...(stage && { stage: stage as any })
    },
    include: {
      messages: {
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
          createdAt: 'asc'
        }
      },
      participants: {
        include: {
          user: {
            select: {
              id: true,
              fullName: true,
              email: true,
              roles: {
                select: {
                  role: true
                }
              }
            }
          }
        }
      }
    },
    orderBy: {
      createdAt: 'desc'
    }
  });

  return discussions;
}

export async function closeDiscussion(discussionId: string) {
  await prisma.discussion.update({
    where: { id: discussionId },
    data: { isClosed: true }
  });

  const discussion = await prisma.discussion.findUnique({
    where: { id: discussionId },
    select: { submissionId: true }
  });

  if (discussion) {
    revalidatePath(`/dashboard/editor/submission/${discussion.submissionId}`);
  }

  return { success: true };
}

export async function getSubmissionParticipants(submissionId: string) {
  const submission = await prisma.submission.findUnique({
    where: { id: submissionId },
    include: {
      author: {
        select: {
          id: true,
          fullName: true,
          email: true
        }
      },
      reviews: {
        include: {
          reviewer: {
            select: {
              id: true,
              fullName: true,
              email: true
            }
          }
        }
      }
    }
  });

  if (!submission) return [];

  // Get journal editors
  const editors = await prisma.user.findMany({
    where: {
      roles: {
        some: {
          journalId: submission.journalId,
          role: {
            in: ['EDITOR', 'JOURNAL_MANAGER']
          }
        }
      }
    },
    select: {
      id: true,
      fullName: true,
      email: true,
      roles: {
        select: {
          role: true
        }
      }
    }
  });

  // Combine all participants
  const participants = [
    { ...submission.author, role: 'Author' },
    ...editors.map(e => ({ ...e, role: e.roles[0]?.role || 'Editor' })),
    ...submission.reviews.map(r => ({ ...r.reviewer, role: 'Reviewer' }))
  ];

  // Remove duplicates
  const uniqueParticipants = participants.filter((p, index, self) =>
    index === self.findIndex(t => t.id === p.id)
  );

  return uniqueParticipants;
}
