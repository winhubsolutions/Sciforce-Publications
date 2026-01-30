"use server";

import prisma from "@/lib/prisma";

export async function generateNativeXml(journalId: string, type: 'issue' | 'article', ids: string[]) {
  const journal = await prisma.journal.findUnique({ where: { id: journalId } });
  if (!journal) throw new Error("Journal not found");

  let xmlContent = "";
  
  if (type === 'article') {
    const submissions = await prisma.submission.findMany({
      where: { id: { in: ids }, journalId },
      include: {
        author: true,
        issue: { include: { volume: true } },
        section: true,
        files: { where: { type: "MANUSCRIPT", fileStage: "GALLEY" } }
      }
    });

    xmlContent = submissions.map(sub => `
    <article xmlns="http://pkp.sfu.ca" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" locale="en_US" date_submitted="${sub.dateSubmitted.toISOString().split('T')[0]}" stage="production" current_publication_id="${sub.id}" status="${sub.status === 'PUBLISHED' ? 3 : 1}">
      <id type="internal" advice="ignore">${sub.id}</id>
      
      <publication version="1" status="3" date_published="${sub.datePublished ? sub.datePublished.toISOString().split('T')[0] : ''}">
        <id type="internal" advice="ignore">${sub.id}</id>
        <title locale="en_US">${sub.title.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</title>
        <abstract locale="en_US">${sub.abstract.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</abstract>
        
        <authors>
          <author include_in_browse="true" user_group_ref="Author">
            <givenname locale="en_US">${sub.author.fullName.split(' ')[0]}</givenname>
            <familyname locale="en_US">${sub.author.fullName.split(' ').slice(1).join(' ')}</familyname>
            <email>${sub.author.email}</email>
          </author>
        </authors>

        ${sub.issue ? `
        <issue_identification>
           <volume>${sub.issue.volume?.number}</volume>
           <number>${sub.issue.number}</number>
           <year>${sub.issue.year}</year>
        </issue_identification>
        ` : ''}

        <pages></pages>

        ${sub.files.map(file => `
        <galley locale="en_US">
           <label>PDF</label>
           <file>
              <href src="${file.path}" mime_type="application/pdf" />
           </file>
        </galley>
        `).join('')}
        
      </publication>
    </article>
    `).join('\n');
  }

  return `<?xml version="1.0"?>
<native xmlns="http://pkp.sfu.ca" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:schemaLocation="http://pkp.sfu.ca native.xsd" version="3.3.0.0">
${xmlContent}
</native>`;
}
