/**
 * Google Scholar Metadata Generator
 * Generates meta tags for Google Scholar indexing
 */

export interface ScholarMetadata {
  title: string;
  authors: string[];
  publicationDate: string;
  journal: string;
  volume?: string;
  issue?: string;
  firstPage?: string;
  lastPage?: string;
  doi?: string;
  issn?: string;
  pdfUrl?: string;
  abstractUrl: string;
  publisher?: string;
}

/**
 * Generate Google Scholar meta tags
 */
export function generateScholarMetaTags(metadata: ScholarMetadata): string {
  const tags: string[] = [];
  
  // Required tags
  tags.push(`<meta name="citation_title" content="${escapeHtml(metadata.title)}">`);
  
  metadata.authors.forEach(author => {
    tags.push(`<meta name="citation_author" content="${escapeHtml(author)}">`);
  });
  
  tags.push(`<meta name="citation_publication_date" content="${metadata.publicationDate}">`);
  tags.push(`<meta name="citation_journal_title" content="${escapeHtml(metadata.journal)}">`);
  
  // Optional tags
  if (metadata.volume) {
    tags.push(`<meta name="citation_volume" content="${metadata.volume}">`);
  }
  
  if (metadata.issue) {
    tags.push(`<meta name="citation_issue" content="${metadata.issue}">`);
  }
  
  if (metadata.firstPage) {
    tags.push(`<meta name="citation_firstpage" content="${metadata.firstPage}">`);
  }
  
  if (metadata.lastPage) {
    tags.push(`<meta name="citation_lastpage" content="${metadata.lastPage}">`);
  }
  
  if (metadata.doi) {
    tags.push(`<meta name="citation_doi" content="${metadata.doi}">`);
  }
  
  if (metadata.issn) {
    tags.push(`<meta name="citation_issn" content="${metadata.issn}">`);
  }
  
  if (metadata.pdfUrl) {
    tags.push(`<meta name="citation_pdf_url" content="${metadata.pdfUrl}">`);
  }
  
  tags.push(`<meta name="citation_abstract_html_url" content="${metadata.abstractUrl}">`);
  
  if (metadata.publisher) {
    tags.push(`<meta name="citation_publisher" content="${escapeHtml(metadata.publisher)}">`);
  }
  
  return tags.join('\n  ');
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
