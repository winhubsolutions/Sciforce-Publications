"use server";

import prisma from "@/lib/prisma";

export async function getAiReviewerSuggestions(submissionId: string) {
  const submission = await prisma.submission.findUnique({
    where: { id: submissionId },
  });

  if (!submission) throw new Error("Submission not found");

  // In a real app, you would:
  // 1. Embed the abstract using an OpenAI/VertexAI embedding model.
  // 2. Query a vector database for similar experts.
  // 3. Or use a keyword-based approach.

  // Mock implementation: find users with the role REVIEWER in the same journal (simulating a match)
  const reviewers = await prisma.user.findMany({
    where: {
      roles: {
        some: {
          journalId: submission.journalId,
          role: "REVIEWER"
        }
      }
    },
    take: 3
  });

  // Map to a suggestion format with a "match score"
  return reviewers.map(r => ({
    id: r.id,
    fullName: r.fullName,
    affiliation: r.affiliation,
    matchScore: Math.floor(Math.random() * (99 - 85 + 1) + 85), // Random score 85-99%
    reason: "Expertise in " + (submission.keywords[0] || "relevant field")
  }));
}

export async function runAiRecommendation(submissionId: string) {
  const submission = await prisma.submission.findUnique({
    where: { id: submissionId },
  });

  if (!submission) throw new Error("Submission not found");

  // In a real app, send abstract to LLM.
  // MOCKING the result based on submission title length/complexity.
  const score = Math.floor(Math.random() * (95 - 70 + 1) + 70);
  
  return {
    score,
    assessment: score > 85 ? "High quality submission with clear methodology." : "Standard submission. Some abstract sections could be more concise.",
    checks: [
      { label: "Abstract Structure", status: "PASS" },
      { label: "Methodology Clarity", status: score > 80 ? "PASS" : "WARN" },
      { label: "Citation Density", status: "PASS" },
      { label: "Language Quality", status: "PASS" }
    ],
    timestamp: new Date().toISOString()
  };
}

export async function runPlagiarismCheck(submissionId: string) {
    console.log(`Running plagiarism check for ${submissionId}`);
    // Simulated delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    return {
        similarityScore: Math.floor(Math.random() * 15), // 0-15% is usually "pass"
        sources: [
            { title: "Journal of Medical Research, 2022", similarity: "3%" },
            { title: "Preprint Archive", similarity: "1.5%" }
        ],
        status: "PASS",
        timestamp: new Date().toISOString()
    };
}
