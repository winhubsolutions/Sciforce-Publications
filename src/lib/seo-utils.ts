/**
 * SEO Utilities for OJS Platform
 * Generates meta tags, titles, and descriptions for all pages
 */

export interface PageSEO {
  title: string;
  description: string;
  canonical?: string;
  keywords?: string;
  author?: string;
  ogType?: string;
  ogImage?: string;
}

/**
 * Generate SEO metadata for site index page
 */
export function getSiteIndexSEO(): PageSEO {
  return {
    title: 'SciForce Open Journal Systems - Hosted Journals',
    description: 'Browse scholarly journals hosted on SciForce OJS platform. Access peer-reviewed research articles across multiple disciplines.',
    canonical: '/',
    ogType: 'website'
  };
}

/**
 * Generate SEO metadata for journal homepage
 */
export function getJournalHomeSEO(journal: {
  name: string;
  description?: string;
  issn?: string;
  subdomain: string;
}): PageSEO {
  return {
    title: `${journal.name} | Open Access Journal`,
    description: journal.description || `${journal.name} - Peer-reviewed scholarly journal publishing research articles.`,
    canonical: `/${journal.subdomain}`,
    keywords: journal.name,
    ogType: 'website'
  };
}

/**
 * Generate SEO metadata for issue page
 */
export function getIssueSEO(issue: {
  title?: string;
  number: number;
  year: number;
  volume?: { number: number };
  journal: { name: string; subdomain: string };
}): PageSEO {
  const volumeInfo = issue.volume ? `Vol ${issue.volume.number} ` : '';
  const title = issue.title || `${volumeInfo}No ${issue.number} (${issue.year})`;
  
  return {
    title: `${title} | ${issue.journal.name}`,
    description: `Browse articles from ${issue.journal.name} - ${volumeInfo}No ${issue.number} (${issue.year})`,
    canonical: `/${issue.journal.subdomain}/issue/${issue.number}`,
    ogType: 'article'
  };
}

/**
 * Generate SEO metadata for article page
 */
export function getArticleSEO(article: {
  title: string;
  abstract?: string;
  author: { fullName: string };
  datePublished?: Date;
  keywords?: string;
  issue?: {
    journal: { name: string; subdomain: string };
  };
  id: string;
}): PageSEO {
  return {
    title: `${article.title} | ${article.issue?.journal.name || 'SciForce'}`,
    description: article.abstract?.substring(0, 160) || `Research article by ${article.author.fullName}`,
    canonical: `/${article.issue?.journal.subdomain}/article/${article.id}`,
    keywords: article.keywords,
    author: article.author.fullName,
    ogType: 'article'
  };
}

/**
 * Generate meta tags array for Next.js metadata
 */
export function generateMetaTags(seo: PageSEO): Array<{ name?: string; property?: string; content: string }> {
  const tags: Array<{ name?: string; property?: string; content: string }> = [
    { name: 'description', content: seo.description }
  ];

  if (seo.keywords) {
    tags.push({ name: 'keywords', content: seo.keywords });
  }

  if (seo.author) {
    tags.push({ name: 'author', content: seo.author });
  }

  // Open Graph
  tags.push({ property: 'og:title', content: seo.title });
  tags.push({ property: 'og:description', content: seo.description });
  
  if (seo.ogType) {
    tags.push({ property: 'og:type', content: seo.ogType });
  }

  if (seo.ogImage) {
    tags.push({ property: 'og:image', content: seo.ogImage });
  }

  // Twitter Card
  tags.push({ name: 'twitter:card', content: 'summary_large_image' });
  tags.push({ name: 'twitter:title', content: seo.title });
  tags.push({ name: 'twitter:description', content: seo.description });

  return tags;
}
