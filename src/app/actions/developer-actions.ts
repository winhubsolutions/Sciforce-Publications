"use server";

import { ResetService } from "@/lib/services/reset-service";
import { SeederService } from "@/lib/services/seeder-service";
import { IssueService } from "@/lib/services/issue-service";
import { revalidatePath } from "next/cache";

export async function resetJournal(journalId: string) {
  try {
    await ResetService.resetJournalData(journalId);
    revalidatePath("/");
    return { success: true, message: "Journal data reset successfully." };
  } catch (e) {
    const message = e instanceof Error ? e.message : "Reset failed";
    return { success: false, message };
  }
}

export async function seedJournal(journalId: string) {
  try {
    await SeederService.seedDummyData(journalId);
    revalidatePath("/");
    return { success: true, message: "Dummy data generated successfully." };
  } catch (e) {
    const message = e instanceof Error ? e.message : "Seeding failed";
    return { success: false, message };
  }
}

export async function createNewIssue(journalId: string) {
  try {
    // Generate logical next volume/issue numbers for demo purposes
    // In a real app, these would be inputs.
    // For now, let's just make a "Next" issue based on random or date.
    const year = new Date().getFullYear();
    const volume = 1; 
    const number = "Issue " + Math.floor(Math.random() * 100); 

    await IssueService.createCurrentIssue(journalId, {
      year,
      volume,
      number,
      title: `Special Issue ${number}`
    });
    
    revalidatePath("/");
    return { success: true, message: "New Current Issue created. Previous issue archived." };
  } catch (e) {
    const message = e instanceof Error ? e.message : "Create issue failed";
    return { success: false, message };
  }
}
