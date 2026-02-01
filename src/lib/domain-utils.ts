/**
 * Gets the base URL of the site.
 * In production, this should ideally be set via NEXT_PUBLIC_BASE_URL.
 */
export function getBaseUrl() {
  if (process.env.NEXT_PUBLIC_BASE_URL) {
    return process.env.NEXT_PUBLIC_BASE_URL;
  }
  
  // Client-side fallback
  if (typeof window !== 'undefined') {
    return `${window.location.protocol}//${window.location.host}`;
  }
  
  // No headers() here because this is often called in sync contexts
  // Fallback for development/production missing env
  return process.env.NODE_ENV === 'production' 
    ? '' 
    : 'http://localhost:3000';
}

/**
 * Gets the root domain (e.g., nistpay.in or localhost:3000).
 * This is used to construct subdomain URLs.
 */
export function getRootDomain() {
  const envDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN || process.env.NEXT_PUBLIC_MAIN_DOMAIN;
  if (envDomain) {
    return envDomain;
  }
  
  if (typeof window !== 'undefined') {
    const host = window.location.host;
    // If the host has a subdomain (e.g., jbme.nistpay.in), we try to extract the root
    const parts = host.split('.');
    if (parts.length > 2) {
      return parts.slice(1).join('.');
    }
    return host;
  }

  // Fallback for production if env vars are missing
  // We use nistpay.in as the default production root if not specified, 
  // as it's the primary domain used in this project.
  return process.env.NODE_ENV === 'production' 
    ? (process.env.VERCEL_URL || 'nistpay.in')
    : 'localhost:3000';
}

/**
 * Constructs a full URL for a journal or article, handling subdomains correctly.
 */
export function getJournalUrl(subdomain: string, path: string = '') {
  const rootDomain = getRootDomain();
  const protocol = process.env.NODE_ENV === 'production' ? 'https' : 'http';
  
  // Ensure path starts with /
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  
  if (rootDomain.includes('localhost')) {
    return `${protocol}://${subdomain}.localhost:3000${normalizedPath}`;
  }
  
  return `${protocol}://${subdomain}.${rootDomain}${normalizedPath}`;
}
