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
  let envDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN || process.env.NEXT_PUBLIC_MAIN_DOMAIN;
  
  // If env domain exists, strip www. if present
  if (envDomain) {
    if (envDomain.startsWith('www.')) {
      envDomain = envDomain.substring(4);
    }
    return envDomain;
  }
  
  let host: string | null = null;

  if (typeof window !== 'undefined') {
    host = window.location.host;
  } else {
    // On server, VERCEL_URL is our best bet for the root host of this deployment
    host = process.env.VERCEL_URL || null;
  }

  if (host) {
    // Check if we're on a Vercel preview URL or sciforce-publications domain
    if (host.includes('vercel.app') || host.includes('sciforce-publications')) {
        const index = host.indexOf('sciforce-publications');
        if (index !== -1) {
            // Return everything from sciforce-publications onwards
            return host.substring(index);
        }
    }

    const parts = host.split('.');
    
    // Handle cases like www.nistpay.in -> nistpay.in
    if (parts.length > 2) {
      if (parts[0] === 'www') {
        return parts.slice(1).join('.');
      }
      // If it's something like jbme.nistpay.in, the root is nistpay.in
      // But we should be careful not to strip too much if it's a domain with 2 dots that isn't a subdomain
      // (e.g. nistpay.co.uk - though here we'd want nistpay.co.uk as root)
      // For now, assuming the platform uses standard TLDs for the root.
      return parts.slice(1).join('.');
    }
    return host;
  }

  return process.env.NODE_ENV === 'production' 
    ? 'nistpay.in'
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
