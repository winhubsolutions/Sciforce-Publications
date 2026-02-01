import prisma from "@/lib/prisma";

export class ResetService {
  /**
   * Resets the transactional data for a specific journal.
   * Keeps users, roles, and journal settings intact.
   */
  static async resetJournalData(journalId: string) {
    if (!journalId) throw new Error("Journal ID is required");

    // 1. Delete Submissions (Cascade will handle ReviewAssignments, Discussion, Files if configured, but let's be explicit where needed)
    // Note: Prisma schema uses Cascades for most, but we'll do some clean up to be safe.
    
    // Delete all submissions for this journal
    await prisma.submission.deleteMany({
      where: { journalId }
    });

    // 2. Delete Issues (and their galleys via cascade typically, but explicit is good)
    await prisma.issue.deleteMany({
      where: { journalId }
    });

    // 3. Delete standalone Activity Logs (if any remain unlinked)
    // Most logs are linked to submission, so they go with it. 

    // 4. Delete Announcements if strictly resetting content? 
    // Usually "reset data" implies submissions/issues. Let's keep Announcements unless requested.
    
    console.log(`[ResetService] Journal ${journalId} data has been reset.`);
    return true;
  }
}
