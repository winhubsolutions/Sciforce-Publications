import prisma from "@/lib/prisma";
import { SubmissionStage } from "@prisma/client";

export class SeederService {
  /**
   * Generates dummy submissions and related workflow data for a journal.
   */
  static async seedDummyData(journalId: string) {
    if (!journalId) throw new Error("Journal ID is required");

    // 1. Get or Create a Dummy Author
    let author = await prisma.user.findFirst({
      where: { email: "dummy.author@example.com" }
    });

    if (!author) {
      author = await prisma.user.create({
        data: {
          email: "dummy.author@example.com",
          fullName: "Dr. Sarah Mitchell",
          passwordHash: "dummy", // Not for login really
          country: "United States",
          affiliation: "Stanford University"
        }
      });
      // Assign AUTHOR role
      await prisma.userJournalRole.create({
        data: {
          userId: author.id,
          journalId,
          role: "AUTHOR"
        }
      });
    }

    // 2. Create Submission in SUBMISSION (Draft/Submitted)
    await prisma.submission.create({
      data: {
        journalId,
        authorId: author.id,
        title: "The Effects of Climate Change on Marine Biodiversity",
        abstract: "This study explores the impact of rising sea temperatures...",
        status: "SUBMITTED",
        stage: SubmissionStage.SUBMISSION,
        dateSubmitted: new Date()
      }
    });

    // 3. Create Submission in REVIEW (Round 1)
    const reviewSub = await prisma.submission.create({
      data: {
        journalId,
        authorId: author.id,
        title: "Machine Learning Algorithms for Medical Diagnosis",
        abstract: "We present a novel approach using CNNs for detecting early signs...",
        status: "IN_REVIEW",
        stage: SubmissionStage.REVIEW,
        dateSubmitted: new Date()
      }
    });
    // Add active Review Round
    await prisma.reviewRound.create({
      data: {
        submissionId: reviewSub.id,
        stageId: SubmissionStage.REVIEW,
        round: 1,
        status: 1
      }
    });
    // Add a file
    await prisma.submissionFile.create({
      data: {
        submissionId: reviewSub.id,
        originalName: "manuscript.pdf",
        path: "/dummy/manuscript.pdf",
        type: "MANUSCRIPT",
        mimeType: "application/pdf",
        fileStage: "SUBMISSION"
      }
    });

    // 4. Create Submission in PRODUCTION (Ready to Publish)
    const prodSub = await prisma.submission.create({
      data: {
        journalId,
        authorId: author.id,
        title: "Sustainable Urban Planning in the 21st Century",
        abstract: "A comprehensive review of sustainable city designs...",
        status: "ACCEPTED",
        stage: SubmissionStage.PRODUCTION,
        dateSubmitted: new Date(Date.now() - 10000000)
      }
    });
    // Add file
    await prisma.submissionFile.create({
      data: {
        submissionId: prodSub.id,
        originalName: "final_proof.pdf",
        path: "/dummy/final_proof.pdf",
        type: "MANUSCRIPT",
        mimeType: "application/pdf",
        fileStage: "PROOF"
      }
    });

    console.log(`[SeederService] Dummy data seeded for Journal ${journalId}.`);
    return true;
  }
}
