import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export async function middleware(request: NextRequest) {
  const url = request.nextUrl.clone();
  const hostname = request.headers.get('host') || '';
  const pathname = url.pathname;
  
  // Extract subdomain from hostname
  let subdomain: string | null = null;
  
  if (hostname.includes('localhost')) {
    const parts = hostname.split('.');
    if (parts.length > 1 && parts[0] !== 'localhost') {
      subdomain = parts[0];
    }
  } else {
    // Production domain (e.g., jbme.platform.com)
    const parts = hostname.split('.');
    if (parts.length > 2) {
      subdomain = parts[0];
    }
  }
  
  // 1. Set the header for journal context (used by getCurrentJournal)
  const requestHeaders = new Headers(request.headers);
  if (subdomain) {
    requestHeaders.set('x-journal-subdomain', subdomain);
  }

  // 2. Perform Internal Redirection (Rewriting)
  if (subdomain && !pathname.startsWith('/_next') && !pathname.startsWith('/api')) {
    url.pathname = `/${subdomain}${pathname}`;
    return NextResponse.rewrite(url, {
      request: {
        headers: requestHeaders,
      },
    });
  }
  
  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};
