"use server";

import prisma from "@/lib/prisma";

/**
 * Generate XML sitemap for SEO
 */
export async function generateSitemap(journalId: string, baseUrl: string) {
  const journal = await prisma.journal.findUnique({
    where: { id: journalId }
  });

  if (!journal) throw new Error("Journal not found");

  // Get all published articles
  const articles = await prisma.submission.findMany({
    where: {
      journalId,
      status: 'PUBLISHED',
      datePublished: { not: null }
    },
    orderBy: { datePublished: 'desc' }
  });

  // Get all published issues
  const issues = await prisma.issue.findMany({
    where: {
      journalId,
      isPublished: true
    },
    orderBy: { datePublished: 'desc' }
  });

  const urls: string[] = [];

  // Homepage
  urls.push(`
  <url>
    <loc>${baseUrl}</loc>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>`);

  // Issues
  issues.forEach(issue => {
    const lastmod = issue.datePublished?.toISOString().split('T')[0] || new Date().toISOString().split('T')[0];
    urls.push(`
  <url>
    <loc>${baseUrl}/issue/view/${issue.id}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>`);
  });

  // Articles
  articles.forEach(article => {
    const lastmod = article.datePublished?.toISOString().split('T')[0] || new Date().toISOString().split('T')[0];
    urls.push(`
  <url>
    <loc>${baseUrl}/article/view/${article.id}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.9</priority>
  </url>`);
  });

  // System Pages
  urls.push(`
  <url>
    <loc>${baseUrl}/issue/archive</loc>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
  </url>`);

  urls.push(`
  <url>
    <loc>${baseUrl}/announcements</loc>
    <changefreq>weekly</changefreq>
    <priority>0.6</priority>
  </url>`);

  urls.push(`
  <url>
    <loc>${baseUrl}/search</loc>
    <changefreq>weekly</changefreq>
    <priority>0.5</priority>
  </url>`);

  // Custom Static Pages
  const staticPages = await prisma.staticPage.findMany({
    where: {
        journalId,
        showInSitemap: true
    }
  });

  staticPages.forEach(page => {
    const lastmod = page.updatedAt.toISOString().split('T')[0];
    urls.push(`
  <url>
    <loc>${baseUrl}/${page.path}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.6</priority>
  </url>`);
  });

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>`;
}
