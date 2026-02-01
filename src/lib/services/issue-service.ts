import prisma from "@/lib/prisma";

export class IssueService {
  /**
   * Creates a new CURRENT issue.
   * Automatically archives the previous current issue.
   */
  static async createCurrentIssue(journalId: string, data: { volume: number, number: string, year: number, title?: string }) {
    if (!journalId) throw new Error("Journal ID is required");

    // 1. Archive any existing current issue
    await prisma.issue.updateMany({
      where: {
        journalId,
        isCurrent: true
      },
      data: {
        isCurrent: false,
        // We assume it remains isPublished=true, effectively strictly "Archived" status in semantics
      }
    });

    // 2. Create/Publish the new Issue
    // Need a Volume first? We can find or create a Volume based on the number passed.
    // For simplicity, let's create a Volume if it doesn't exist for this year.
    let volume = await prisma.volume.findFirst({
      where: { journalId, year: data.year, number: data.volume }
    });

    if (!volume) {
      volume = await prisma.volume.create({
        data: {
          journalId,
          year: data.year,
          number: data.volume,
          title: `Vol ${data.volume} (${data.year})`
        }
      });
    }

    const newIssue = await prisma.issue.create({
      data: {
        journalId,
        volumeId: volume.id,
        number: data.number,
        year: data.year,
        title: data.title,
        isPublished: true, // Auto-publish as requested
        isCurrent: true,
        datePublished: new Date()
      }
    });

    console.log(`[IssueService] Created new Current Issue: ${newIssue.title || newIssue.number}`);
    return newIssue;
  }

  static async getArchive(journalId: string) {
    return await prisma.issue.findMany({
      where: {
        journalId,
        isPublished: true,
        isCurrent: false
      },
      orderBy: { datePublished: 'desc' },
      include: { volume: true }
    });
  }

  static async getCurrentIssue(journalId: string) {
    return await prisma.issue.findFirst({
      where: {
        journalId,
        isCurrent: true
      },
      include: {
        volume: true,
        articles: {
          include: { author: true }
        }
      }
    });
  }
}
