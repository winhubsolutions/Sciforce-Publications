import { getAllJournals } from "@/app/actions/site-admin-actions";
import prisma from "@/lib/prisma";
import { MetadataRoute } from 'next';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
  const journals = await getAllJournals();

  const sitemapEntries: MetadataRoute.Sitemap = [];

  // Add site index
  sitemapEntries.push({
    url: baseUrl,
    lastModified: new Date(),
    changeFrequency: 'weekly',
    priority: 1.0
  });

  // Add each journal homepage
  for (const journal of journals) {
    const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN || process.env.NEXT_PUBLIC_MAIN_DOMAIN || 'localhost:3000';
    const journalUrl = baseUrl.includes('localhost') 
      ? `http://${journal.subdomain}.localhost:3000`
      : `${baseUrl.split('://')[0]}://${journal.subdomain}.${rootDomain}`;
    
    sitemapEntries.push({
      url: journalUrl,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.9
    });

    // Add issues for this journal
    const issues = await prisma.issue.findMany({
      where: { 
        journalId: journal.id,
        isPublished: true
      },
      orderBy: { datePublished: 'desc' }
    });

    for (const issue of issues) {
      sitemapEntries.push({
        url: `${journalUrl}/issue/view/${issue.id}`,
        lastModified: issue.datePublished || new Date(),
        changeFrequency: 'monthly',
        priority: 0.7
      });
    }

    // Add articles for this journal
    const articles = await prisma.submission.findMany({
      where: {
        journalId: journal.id,
        status: 'PUBLISHED'
      },
      orderBy: { datePublished: 'desc' }
    });

    for (const article of articles) {
      sitemapEntries.push({
        url: `${journalUrl}/article/view/${article.id}`,
        lastModified: article.datePublished || new Date(),
        changeFrequency: 'yearly',
        priority: 0.8
      });
    }

    // Add custom static pages for this journal
    const staticPages = await prisma.staticPage.findMany({
      where: {
        journalId: journal.id,
        showInSitemap: true
      },
      orderBy: { updatedAt: 'desc' }
    });

    for (const page of staticPages) {
      sitemapEntries.push({
        url: `${journalUrl}/${page.path}`,
        lastModified: page.updatedAt || new Date(),
        changeFrequency: 'monthly',
        priority: 0.6
      });
    }
  }

  return sitemapEntries;
}
