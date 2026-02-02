/**
 * Dublin Core Metadata Generator
 * Implements DC metadata for article pages per OJS standards
 */

interface DublinCoreMetadata {
  title: string;
  creator: string[];
  subject?: string[];
  description?: string;
  publisher?: string;
  contributor?: string[];
  date: string;
  type: string;
  format: string;
  identifier: string;
  source?: string;
  language: string;
  relation?: string;
  coverage?: string;
  rights?: string;
}

export function generateDublinCoreTags(metadata: DublinCoreMetadata): Record<string, string | string[]> {
  const tags: Record<string, string | string[]> = {};

  // Core DC elements
  tags['DC.Title'] = metadata.title;
  
  if (metadata.creator && metadata.creator.length > 0) {
    tags['DC.Creator'] = metadata.creator;
  }
  
  if (metadata.subject && metadata.subject.length > 0) {
    tags['DC.Subject'] = metadata.subject;
  }

  if (metadata.description) {
    tags['DC.Description'] = metadata.description;
  }

  if (metadata.publisher) {
    tags['DC.Publisher'] = metadata.publisher;
  }

  if (metadata.contributor && metadata.contributor.length > 0) {
    tags['DC.Contributor'] = metadata.contributor;
  }

  tags['DC.Date'] = metadata.date;
  tags['DC.Type'] = metadata.type;
  tags['DC.Format'] = metadata.format;
  tags['DC.Identifier'] = metadata.identifier;

  if (metadata.source) {
    tags['DC.Source'] = metadata.source;
  }

  tags['DC.Language'] = metadata.language;

  if (metadata.relation) {
    tags['DC.Relation'] = metadata.relation;
  }

  if (metadata.coverage) {
    tags['DC.Coverage'] = metadata.coverage;
  }

  if (metadata.rights) {
    tags['DC.Rights'] = metadata.rights;
  }

  return tags;
}

/**
 * Generate Dublin Core metadata for an article
 */
export function generateArticleDublinCore(article: {
  title: string;
  abstract?: string;
  author: { fullName: string };
  authorsJson?: unknown;
  datePublished?: Date;
  doi?: string;
  keywords?: string[];
  subjects?: string[];
  disciplines?: string[];
  languages?: string[];
  agencies?: string[];
  issue?: {
    journal: {
      name: string;
      publisher?: string;
      issn?: string;
    };
  };
}): Record<string, string | string[]> {
  // Get all authors
  let authors: string[] = [];
  if (article.authorsJson && Array.isArray(article.authorsJson)) {
    authors = (article.authorsJson as { name: string }[]).map(a => a.name);
  } else {
    authors = [article.author.fullName];
  }

  const combinedSubjects = [
    ...(article.keywords || []),
    ...(article.subjects || []),
    ...(article.disciplines || [])
  ].filter(Boolean) as string[]; // Ensure type is string[]

  const metadata: DublinCoreMetadata = {
    title: article.title,
    creator: authors,
    subject: combinedSubjects.length > 0 ? combinedSubjects : undefined, // Pass undefined if empty
    description: article.abstract,
    publisher: article.issue?.journal.publisher || 'SciForce Academic',
    contributor: article.agencies && article.agencies.length > 0 ? article.agencies : undefined, // Pass undefined if empty
    date: article.datePublished ? article.datePublished.toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
    type: 'Text.Serial.Journal',
    format: 'application/pdf',
    identifier: article.doi || `article-${Date.now()}`,
    source: article.issue?.journal.issn,
    language: article.languages?.[0] || 'en',
    rights: 'Copyright (c) ' + new Date().getFullYear()
  };

  return generateDublinCoreTags(metadata);
}
