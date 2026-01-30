"use server";

import prisma from "@/lib/prisma";
import { generateDOI, generateDOISuffix } from "@/lib/doi-utils";
import { revalidatePath } from "next/cache";

/**
 * Assign a DOI to a submission
 * Auto-generates based on journal prefix and article metadata
 */
export async function assignDOI(submissionId: string) {
  const submission = await prisma.submission.findUnique({
    where: { id: submissionId },
    include: {
      journal: true,
      issue: {
        include: {
          volume: true
        }
      }
    }
  });

  if (!submission) throw new Error("Submission not found");
  if (!submission.journal.doiPrefix) throw new Error("Journal DOI prefix not configured");
  if (submission.doi) throw new Error("DOI already assigned");

  // Get article sequence number (count of published articles in this issue)
  const articleSequence = submission.issue 
    ? await prisma.submission.count({
        where: {
          issueId: submission.issue.id,
          status: 'PUBLISHED',
          datePublished: { lte: submission.datePublished || new Date() }
        }
      })
    : 1;

  // Generate DOI suffix
  const suffix = generateDOISuffix({
    journalAbbrev: submission.journal.abbreviation || submission.journal.initials || 'journal',
    volumeNumber: submission.issue?.volume?.number,
    issueNumber: submission.issue?.number,
    articleSequence
  });

  const doi = generateDOI(submission.journal.doiPrefix, suffix);

  // Update submission with DOI
  await prisma.submission.update({
    where: { id: submissionId },
    data: { doi }
  });

  revalidatePath(`/dashboard/editor/submission/${submissionId}`);
  return doi;
}

/**
 * Generate Crossref XML for DOI registration
 */
export async function generateCrossrefXML(submissionIds: string[]) {
  const submissions = await prisma.submission.findMany({
    where: { id: { in: submissionIds } },
    include: {
      author: true,
      journal: true,
      issue: {
        include: { volume: true }
      }
    }
  });

  const xmlContent = submissions.map(sub => {
    const pubDate = sub.datePublished || new Date();
    
    return `
    <journal_article publication_type="full_text">
      <titles>
        <title>${escapeXml(sub.title)}</title>
      </titles>
      <contributors>
        <person_name sequence="first" contributor_role="author">
          <given_name>${escapeXml(sub.author.fullName.split(' ')[0])}</given_name>
          <surname>${escapeXml(sub.author.fullName.split(' ').slice(1).join(' '))}</surname>
        </person_name>
      </contributors>
      <publication_date>
        <month>${pubDate.getMonth() + 1}</month>
        <day>${pubDate.getDate()}</day>
        <year>${pubDate.getFullYear()}</year>
      </publication_date>
      ${sub.doi ? `<doi_data>
        <doi>${sub.doi}</doi>
        <resource>https://${sub.journal.subdomain}.example.com/article/${sub.id}</resource>
      </doi_data>` : ''}
    </journal_article>`;
  }).join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<doi_batch xmlns="http://www.crossref.org/schema/5.3.1" version="5.3.1">
  <head>
    <doi_batch_id>batch_${Date.now()}</doi_batch_id>
    <timestamp>${Date.now()}</timestamp>
    <depositor>
      <depositor_name>SciForce OJS</depositor_name>
      <email_address>admin@example.com</email_address>
    </depositor>
  </head>
  <body>
    <journal>
      ${xmlContent}
    </journal>
  </body>
</doi_batch>`;
}

/**
 * Update journal DOI prefix
 */
export async function updateDoiPrefix(journalId: string, prefix: string) {
  await prisma.journal.update({
    where: { id: journalId },
    data: { doiPrefix: prefix }
  });
  revalidatePath(`/dashboard/editor/settings/distribution`);
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}
