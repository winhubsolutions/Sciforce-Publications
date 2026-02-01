export function getBaseUrl() {
  if (process.env.NEXT_PUBLIC_BASE_URL) {
    return process.env.NEXT_PUBLIC_BASE_URL;
  }
  
  if (typeof window !== 'undefined') {
    return `${window.location.protocol}//${window.location.host}`;
  }
  
  // In server components, this might be tricky, but we usually want to avoid 
  // hardcoding localhost in production even as a fallback.
  return process.env.NODE_ENV === 'production' 
    ? '' // Better to return empty than wrong domain in production
    : 'http://localhost:3000';
}

export function getRootDomain() {
  if (process.env.NEXT_PUBLIC_ROOT_DOMAIN) {
    return process.env.NEXT_PUBLIC_ROOT_DOMAIN;
  }
  
  if (process.env.NEXT_PUBLIC_MAIN_DOMAIN) {
    return process.env.NEXT_PUBLIC_MAIN_DOMAIN;
  }

  if (typeof window !== 'undefined') {
    const host = window.location.host;
    // Simple logic to strip first subdomain if it's there
    // In production we expect this to be set though
    return host;
  }

  return process.env.NODE_ENV === 'production' 
    ? '' 
    : 'localhost:3000';
}
