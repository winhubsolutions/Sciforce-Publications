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

export function generateDublinCoreTags(metadata: DublinCoreMetadata): Record<string, string> {
  const tags: Record<string, string> = {};

  // Core DC elements
  tags['DC.Title'] = metadata.title;
  metadata.creator.forEach((creator, index) => {
    tags[`DC.Creator.PersonalName.${index + 1}`] = creator;
  });
  
  if (metadata.subject && metadata.subject.length > 0) {
    metadata.subject.forEach((subject, index) => {
      tags[`DC.Subject.${index + 1}`] = subject;
    });
  }

  if (metadata.description) {
    tags['DC.Description'] = metadata.description;
  }

  if (metadata.publisher) {
    tags['DC.Publisher'] = metadata.publisher;
  }

  if (metadata.contributor && metadata.contributor.length > 0) {
    metadata.contributor.forEach((contributor, index) => {
      tags[`DC.Contributor.${index + 1}`] = contributor;
    });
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
  datePublished?: Date;
  doi?: string;
  keywords?: string;
  issue?: {
    journal: {
      name: string;
      publisher?: string;
      issn?: string;
    };
  };
}): Record<string, string> {
  const metadata: DublinCoreMetadata = {
    title: article.title,
    creator: [article.author.fullName],
    subject: article.keywords ? article.keywords.split(',').map(k => k.trim()) : undefined,
    description: article.abstract,
    publisher: article.issue?.journal.publisher || 'SciForce Academic',
    date: article.datePublished ? article.datePublished.toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
    type: 'Text.Serial.Journal',
    format: 'application/pdf',
    identifier: article.doi || `article-${Date.now()}`,
    source: article.issue?.journal.issn,
    language: 'en',
    rights: 'Copyright (c) ' + new Date().getFullYear()
  };

  return generateDublinCoreTags(metadata);
}
