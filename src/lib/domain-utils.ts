/**
 * Gets the base URL of the site.
 */
export function getBaseUrl() {
  if (process.env.NEXT_PUBLIC_BASE_URL) {
    return process.env.NEXT_PUBLIC_BASE_URL;
  }
  
  if (typeof window !== 'undefined') {
    return `${window.location.protocol}//${window.location.host}`;
  }
  
  return process.env.NODE_ENV === 'production' 
    ? 'https://nistpay.in' 
    : 'http://localhost:3000';
}

/**
 * Gets the root domain (strictly nistpay.in for production).
 */
export function getRootDomain() {
  let envDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN || process.env.NEXT_PUBLIC_MAIN_DOMAIN || 'nistpay.in';
  
  if (envDomain.startsWith('www.')) {
    envDomain = envDomain.substring(4);
  }
  
  // If we are in development and not on nistpay.in, fallback to localhost
  if (process.env.NODE_ENV !== 'production' && !envDomain.includes('nistpay.in') && typeof window !== 'undefined') {
     if (window.location.host.includes('localhost')) return 'localhost:3000';
  }

  return envDomain;
}

/**
 * Constructs a full URL for a journal or article.
 */
export function getJournalUrl(subdomain: string, path: string = '') {
  const rootDomain = getRootDomain();
  const protocol = process.env.NODE_ENV === 'production' ? 'https' : 'http';
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  
  if (rootDomain.includes('localhost')) {
    return `${protocol}://${subdomain}.localhost:3000${normalizedPath}`;
  }
  
  return `${protocol}://${subdomain}.${rootDomain}${normalizedPath}`;
}
