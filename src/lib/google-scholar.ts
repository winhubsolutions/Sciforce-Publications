/**
 * Google Scholar Metadata Generator
 * Implements citation meta tags for Google Scholar indexing
 */

interface GoogleScholarMetadata {
  title: string;
  authors: string[];
  publicationDate: string;
  journalTitle: string;
  volume?: number;
  issue?: number;
  firstPage?: number;
  lastPage?: number;
  pdfUrl?: string;
  abstractUrl: string;
  issn?: string;
  doi?: string;
  publisher?: string;
  language?: string;
}

export function generateGoogleScholarTags(metadata: GoogleScholarMetadata): Record<string, string> {
  const tags: Record<string, string> = {};

  // Required fields
  tags['citation_title'] = metadata.title;
  
  metadata.authors.forEach(author => {
    if (!tags['citation_author']) {
      tags['citation_author'] = author;
    } else {
      // For multiple authors, we need multiple meta tags
      // This will be handled in the component
    }
  });

  tags['citation_publication_date'] = metadata.publicationDate;
  tags['citation_journal_title'] = metadata.journalTitle;

  // Optional but recommended fields
  if (metadata.volume) {
    tags['citation_volume'] = metadata.volume.toString();
  }

  if (metadata.issue) {
    tags['citation_issue'] = metadata.issue.toString();
  }

  if (metadata.firstPage) {
    tags['citation_firstpage'] = metadata.firstPage.toString();
  }

  if (metadata.lastPage) {
    tags['citation_lastpage'] = metadata.lastPage.toString();
  }

  if (metadata.pdfUrl) {
    tags['citation_pdf_url'] = metadata.pdfUrl;
  }

  tags['citation_abstract_html_url'] = metadata.abstractUrl;

  if (metadata.issn) {
    tags['citation_issn'] = metadata.issn;
  }

  if (metadata.doi) {
    tags['citation_doi'] = metadata.doi;
  }

  if (metadata.publisher) {
    tags['citation_publisher'] = metadata.publisher;
  }

  if (metadata.language) {
    tags['citation_language'] = metadata.language;
  }

  return tags;
}

/**
 * Generate Google Scholar metadata for an article
 */
export function generateArticleScholarMetadata(
  article: {
    id: string;
    title: string;
    abstract?: string;
    author: { fullName: string };
    datePublished?: Date;
    doi?: string;
    pages?: string | null;
    issue?: {
      number: number;
      year: number;
      volume?: { number: number };
      journal: {
        name: string;
        issn?: string;
        publisher?: string;
        subdomain: string;
      };
    };
  },
  baseUrl: string
): GoogleScholarMetadata {
  const pages = article.pages?.split('-');
  
  return {
    title: article.title,
    authors: [article.author.fullName],
    publicationDate: article.datePublished 
      ? article.datePublished.toISOString().split('T')[0]
      : new Date().toISOString().split('T')[0],
    journalTitle: article.issue?.journal.name || 'SciForce Journal',
    volume: article.issue?.volume?.number,
    issue: article.issue?.number,
    firstPage: pages && pages[0] ? parseInt(pages[0]) : undefined,
    lastPage: pages && pages[1] ? parseInt(pages[1]) : undefined,
    pdfUrl: `${baseUrl}/${article.issue?.journal.subdomain}/article/${article.id}/download`,
    abstractUrl: `${baseUrl}/${article.issue?.journal.subdomain}/article/${article.id}`,
    issn: article.issue?.journal.issn,
    doi: article.doi,
    publisher: article.issue?.journal.publisher,
    language: 'en'
  };
}

/**
 * Generate array of meta tags for multiple authors
 */
export function generateScholarMetaTags(metadata: GoogleScholarMetadata): Array<{ name: string; content: string }> {
  const tags: Array<{ name: string; content: string }> = [];

  // Title
  tags.push({ name: 'citation_title', content: metadata.title });

  // Authors (multiple tags for multiple authors)
  metadata.authors.forEach(author => {
    tags.push({ name: 'citation_author', content: author });
  });

  // Publication date
  tags.push({ name: 'citation_publication_date', content: metadata.publicationDate });

  // Journal title
  tags.push({ name: 'citation_journal_title', content: metadata.journalTitle });

  // Optional fields
  if (metadata.volume) {
    tags.push({ name: 'citation_volume', content: metadata.volume.toString() });
  }

  if (metadata.issue) {
    tags.push({ name: 'citation_issue', content: metadata.issue.toString() });
  }

  if (metadata.firstPage) {
    tags.push({ name: 'citation_firstpage', content: metadata.firstPage.toString() });
  }

  if (metadata.lastPage) {
    tags.push({ name: 'citation_lastpage', content: metadata.lastPage.toString() });
  }

  if (metadata.pdfUrl) {
    tags.push({ name: 'citation_pdf_url', content: metadata.pdfUrl });
  }

  tags.push({ name: 'citation_abstract_html_url', content: metadata.abstractUrl });

  if (metadata.issn) {
    tags.push({ name: 'citation_issn', content: metadata.issn });
  }

  if (metadata.doi) {
    tags.push({ name: 'citation_doi', content: metadata.doi });
  }

  if (metadata.publisher) {
    tags.push({ name: 'citation_publisher', content: metadata.publisher });
  }

  if (metadata.language) {
    tags.push({ name: 'citation_language', content: metadata.language });
  }

  return tags;
}
