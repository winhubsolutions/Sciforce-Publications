/**
 * Citation Style Language (CSL) Utilities
 * Generates citations in multiple academic formats
 */

export interface CSLData {
  type: 'article-journal';
  title: string;
  author: Array<{ family: string; given: string }>;
  'container-title': string;
  volume?: string;
  issue?: string;
  page?: string;
  DOI?: string;
  ISSN?: string;
  issued: { 'date-parts': [[number, number?, number?]] };
  publisher?: string;
}

/**
 * Convert submission data to CSL JSON format
 */
export function toCSL(article: {
  title: string;
  author: { fullName: string };
  journal: { name: string; issn?: string | null; publisher?: string | null };
  issue?: { number: string; volume?: { number: number } } | null;
  doi?: string | null;
  datePublished?: Date | null;
}): CSLData {
  const authorParts = article.author.fullName.split(' ');
  const given = authorParts[0];
  const family = authorParts.slice(1).join(' ') || authorParts[0];

  const pubDate = article.datePublished || new Date();
  
  return {
    type: 'article-journal',
    title: article.title,
    author: [{ family, given }],
    'container-title': article.journal.name,
    volume: article.issue?.volume?.number?.toString(),
    issue: article.issue?.number,
    DOI: article.doi || undefined,
    ISSN: article.journal.issn || undefined,
    publisher: article.journal.publisher || undefined,
    issued: {
      'date-parts': [[
        pubDate.getFullYear(),
        pubDate.getMonth() + 1,
        pubDate.getDate()
      ]]
    }
  };
}

/**
 * Generate APA citation
 */
export function generateAPA(csl: CSLData): string {
  const author = csl.author[0];
  const year = csl.issued['date-parts'][0][0];
  
  let citation = `${author.family}, ${author.given.charAt(0)}. (${year}). ${csl.title}. `;
  citation += `*${csl['container-title']}*`;
  
  if (csl.volume) citation += `, ${csl.volume}`;
  if (csl.issue) citation += `(${csl.issue})`;
  if (csl.page) citation += `, ${csl.page}`;
  if (csl.DOI) citation += `. https://doi.org/${csl.DOI}`;
  
  return citation;
}

/**
 * Generate MLA citation
 */
export function generateMLA(csl: CSLData): string {
  const author = csl.author[0];
  
  let citation = `${author.family}, ${author.given}. "${csl.title}." `;
  citation += `*${csl['container-title']}*`;
  
  if (csl.volume) citation += `, vol. ${csl.volume}`;
  if (csl.issue) citation += `, no. ${csl.issue}`;
  
  const year = csl.issued['date-parts'][0][0];
  citation += `, ${year}`;
  
  if (csl.page) citation += `, pp. ${csl.page}`;
  if (csl.DOI) citation += `. doi:${csl.DOI}`;
  
  return citation + '.';
}

/**
 * Generate Chicago citation
 */
export function generateChicago(csl: CSLData): string {
  const author = csl.author[0];
  const year = csl.issued['date-parts'][0][0];
  
  let citation = `${author.family}, ${author.given}. "${csl.title}." `;
  citation += `*${csl['container-title']}*`;
  
  if (csl.volume) citation += ` ${csl.volume}`;
  if (csl.issue) citation += `, no. ${csl.issue}`;
  
  citation += ` (${year})`;
  
  if (csl.page) citation += `: ${csl.page}`;
  if (csl.DOI) citation += `. https://doi.org/${csl.DOI}`;
  
  return citation + '.';
}

/**
 * Generate BibTeX citation
 */
export function generateBibTeX(csl: CSLData, citeKey: string): string {
  const author = csl.author[0];
  const year = csl.issued['date-parts'][0][0];
  
  let bibtex = `@article{${citeKey},\n`;
  bibtex += `  author = {${author.family}, ${author.given}},\n`;
  bibtex += `  title = {${csl.title}},\n`;
  bibtex += `  journal = {${csl['container-title']}},\n`;
  bibtex += `  year = {${year}},\n`;
  
  if (csl.volume) bibtex += `  volume = {${csl.volume}},\n`;
  if (csl.issue) bibtex += `  number = {${csl.issue}},\n`;
  if (csl.page) bibtex += `  pages = {${csl.page}},\n`;
  if (csl.DOI) bibtex += `  doi = {${csl.DOI}},\n`;
  if (csl.ISSN) bibtex += `  issn = {${csl.ISSN}},\n`;
  
  bibtex += '}';
  return bibtex;
}
