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
  authorsJson?: unknown;
  journal: { name: string; issn?: string | null; publisher?: string | null };
  issue?: { number: string; volume?: { number: number } } | null;
  doi?: string | null;
  datePublished?: Date | null;
  pages?: string | null;
}): CSLData {
  let authors: Array<{ family: string; given: string }> = [];

  if (article.authorsJson && Array.isArray(article.authorsJson)) {
    authors = (article.authorsJson as { name: string }[]).map(a => {
      const parts = a.name.split(' ');
      return {
        given: parts[0],
        family: parts.slice(1).join(' ') || parts[0]
      };
    });
  } else {
    const authorParts = article.author.fullName.split(' ');
    const given = authorParts[0];
    const family = authorParts.slice(1).join(' ') || authorParts[0];
    authors = [{ family, given }];
  }

  const pubDate = article.datePublished || new Date();
  
  return {
    type: 'article-journal',
    title: article.title,
    author: authors,
    'container-title': article.journal.name,
    volume: article.issue?.volume?.number?.toString(),
    issue: article.issue?.number,
    page: article.pages || undefined,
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
  const authors = csl.author.map(a => `${a.family}, ${a.given.charAt(0)}.`);
  let authorStr = authors.slice(0, -1).join(', ');
  if (authors.length > 1) authorStr += ` & ${authors[authors.length - 1]}`;
  else authorStr = authors[0];
  
  const year = csl.issued['date-parts'][0][0];
  
  let citation = `${authorStr} (${year}). ${csl.title}. `;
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
  let authorStr = "";
  if (csl.author.length === 1) {
    authorStr = `${csl.author[0].family}, ${csl.author[0].given}`;
  } else if (csl.author.length === 2) {
    authorStr = `${csl.author[0].family}, ${csl.author[0].given}, and ${csl.author[1].given} ${csl.author[1].family}`;
  } else {
    authorStr = `${csl.author[0].family}, ${csl.author[0].given}, et al`;
  }
  
  let citation = `${authorStr}. "${csl.title}." `;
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
  let authorStr = "";
  if (csl.author.length === 1) {
    authorStr = `${csl.author[0].family}, ${csl.author[0].given}`;
  } else if (csl.author.length <= 10) {
    authorStr = csl.author.map(a => `${a.given} ${a.family}`).slice(0, -1).join(', ') + `, and ${csl.author[csl.author.length-1].given} ${csl.author[csl.author.length-1].family}`;
  } else {
    authorStr = `${csl.author[0].given} ${csl.author[0].family}, et al`;
  }

  const year = csl.issued['date-parts'][0][0];
  
  let citation = `${authorStr}. "${csl.title}." `;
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
  const authorStr = csl.author.map(a => `${a.family}, ${a.given}`).join(' and ');
  const year = csl.issued['date-parts'][0][0];
  
  let bibtex = `@article{${citeKey},\n`;
  bibtex += `  author = {${authorStr}},\n`;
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

/**
 * Generate RIS (EndNote, Reference Manager) citation
 */
export function generateRIS(csl: CSLData): string {
  const year = csl.issued['date-parts'][0][0];
  
  let ris = `TY  - JOUR\n`;
  ris += `TI  - ${csl.title}\n`;
  
  csl.author.forEach(author => {
    ris += `AU  - ${author.family}, ${author.given}\n`;
  });
  
  ris += `JF  - ${csl['container-title']}\n`;
  ris += `PY  - ${year}\n`;
  if (csl.volume) ris += `VL  - ${csl.volume}\n`;
  if (csl.issue) ris += `IS  - ${csl.issue}\n`;
  if (csl.page) ris += `SP  - ${csl.page}\n`;
  if (csl.DOI) ris += `DO  - ${csl.DOI}\n`;
  if (csl.ISSN) ris += `SN  - ${csl.ISSN}\n`;
  ris += `ER  - `;
  
  return ris;
}
