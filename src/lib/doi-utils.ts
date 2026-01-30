/**
 * DOI Utilities for SciForce OJS
 * Handles DOI pattern generation and validation
 */

export interface DOIComponents {
  prefix: string;      // e.g., "10.1234"
  suffix: string;      // e.g., "journal.v1i1.1"
}

/**
 * Generate a DOI suffix based on article metadata
 * Pattern: journal.v{volume}i{issue}.{article_number}
 */
export function generateDOISuffix(params: {
  journalAbbrev: string;
  volumeNumber?: number;
  issueNumber?: string;
  articleSequence: number;
}): string {
  const { journalAbbrev, volumeNumber, issueNumber, articleSequence } = params;
  
  const journal = journalAbbrev.toLowerCase().replace(/[^a-z0-9]/g, '');
  const vol = volumeNumber ? `v${volumeNumber}` : '';
  const iss = issueNumber ? `i${issueNumber}` : '';
  
  return `${journal}.${vol}${iss}.${articleSequence}`;
}

/**
 * Generate a complete DOI from prefix and components
 */
export function generateDOI(prefix: string, suffix: string): string {
  // Ensure prefix starts with "10."
  const normalizedPrefix = prefix.startsWith('10.') ? prefix : `10.${prefix}`;
  return `${normalizedPrefix}/${suffix}`;
}

/**
 * Validate DOI format
 */
export function validateDOI(doi: string): boolean {
  // Basic DOI pattern: 10.xxxx/suffix
  const doiPattern = /^10\.\d{4,}\/[^\s]+$/;
  return doiPattern.test(doi);
}

/**
 * Parse a DOI into components
 */
export function parseDOI(doi: string): DOIComponents | null {
  const match = doi.match(/^(10\.\d+)\/(.+)$/);
  if (!match) return null;
  
  return {
    prefix: match[1],
    suffix: match[2]
  };
}

/**
 * Generate DOI URL for resolution
 */
export function getDOIUrl(doi: string): string {
  return `https://doi.org/${doi}`;
}
