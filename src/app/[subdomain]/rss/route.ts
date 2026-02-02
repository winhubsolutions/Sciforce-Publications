import { NextRequest } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ subdomain: string }> }
) {
  const { subdomain } = await params;
  const journal = await prisma.journal.findUnique({
    where: { subdomain },
    include: {
      submissions: {
        where: {
          status: 'PUBLISHED',
          datePublished: { not: null }
        },
        orderBy: { datePublished: 'desc' },
        take: 20,
        include: {
          author: true,
          issue: {
            include: { volume: true }
          }
        }
      }
    }
  });

  if (!journal) {
    return new Response('Journal not found', { status: 404 });
  }

  const host = request.headers.get('host') || '';
  const protocol = host.includes('localhost') ? 'http' : 'https';
  const baseUrl = `${protocol}://${host}`;
  const buildDate = new Date().toUTCString();

  const items = journal.submissions.map(article => {
    const pubDate = article.datePublished?.toUTCString() || buildDate;
    const description = article.abstract.substring(0, 300) + '...';
    
    // Get all authors
    let authorList = "";
    if (article.authorsJson && Array.isArray(article.authorsJson)) {
        authorList = (article.authorsJson as { name: string }[]).map(a => `<dc:creator>${escapeXml(a.name)}</dc:creator>`).join('\n      ');
    } else {
        authorList = `<dc:creator>${escapeXml(article.author.fullName)}</dc:creator>`;
    }
    
    return `
    <item>
      <title>${escapeXml(article.title)}</title>
      <link>${baseUrl}/article/view/${article.id}</link>
      <description>${escapeXml(description)}</description>
      ${authorList}
      <pubDate>${pubDate}</pubDate>
      <guid isPermaLink="true">${baseUrl}/article/view/${article.id}</guid>
      ${article.doi ? `<dc:identifier>doi:${article.doi}</dc:identifier>` : ''}
    </item>`;
  }).join('\n');

  const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(journal.name)}</title>
    <link>${baseUrl}</link>
    <description>${escapeXml(journal.description || 'Latest articles')}</description>
    <language>en</language>
    <lastBuildDate>${buildDate}</lastBuildDate>
    <atom:link href="${baseUrl}/rss" rel="self" type="application/rss+xml" />
    ${items}
  </channel>
</rss>`;

  return new Response(rss, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600'
    }
  });
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}
