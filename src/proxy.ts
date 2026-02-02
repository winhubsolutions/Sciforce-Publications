
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { getToken } from 'next-auth/jwt';

const rateLimitMap = new Map();

export async function proxy(request: NextRequest) {
  // 1. Security Headers & Rate Limiting (Hack Prevention)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const ip = request.headers.get("x-forwarded-for") || (request as any).ip || "127.0.0.1";
  const limit = 100; // Requests per minute
  const windowMs = 60 * 1000;
  
  if (!rateLimitMap.has(ip)) {
    rateLimitMap.set(ip, { count: 0, lastReset: Date.now() });
  }

  const ipData = rateLimitMap.get(ip);
  if (Date.now() - ipData.lastReset > windowMs) {
    ipData.count = 0;
    ipData.lastReset = Date.now();
  }

  if (ipData.count >= limit) {
    return new NextResponse("Too Many Requests", { status: 429 });
  }
  
  ipData.count += 1;

  // Existing Authentication & Routing Logic
  const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET });
  const url = request.nextUrl.clone();
  const pathname = url.pathname;

  // Enforce 2FA
  if (token?.requires2FA && !pathname.startsWith('/login/2fa') && !pathname.startsWith('/api/auth')) {
    return NextResponse.redirect(new URL('/login/2fa', request.url));
  }

  const hostname = (request.headers.get('host') || '').toLowerCase().split(':')[0];
  
  // Extract subdomain from hostname
  let subdomain: string | null = null;
  
  // 1. Localhost Subdomain Extraction
  if (hostname.includes('localhost')) {
    const parts = hostname.split('.');
    if (parts.length > 1 && parts[0] !== 'localhost') {
      subdomain = parts[0];
    }
  } 
  // 2. Production Subdomain Extraction (nistpay.in)
  else if (hostname.endsWith('nistpay.in')) {
    const parts = hostname.split('.');
    if (parts.length >= 3) {
      const potentialSubdomain = parts[0];
      if (potentialSubdomain !== 'www' && potentialSubdomain !== 'nistpay') {
        subdomain = potentialSubdomain;
      }
    }
  }
  
  // 1. Set the header for journal context (used by getCurrentJournal)
  const requestHeaders = new Headers(request.headers);
  if (subdomain) {
    requestHeaders.set('x-journal-subdomain', subdomain);
  }

  // 2. Perform Internal Redirection (Rewriting)
  let response;
  const isGlobalRoute = pathname.startsWith('/site-admin') || 
                        pathname.startsWith('/superadmin') ||
                        pathname.startsWith('/api') ||
                        pathname.startsWith('/_next') ||
                        pathname.startsWith('/uploads');

  if (subdomain && !isGlobalRoute) {
    url.pathname = `/${subdomain}${pathname}`;
    response = NextResponse.rewrite(url, {
      request: {
        headers: requestHeaders,
      },
    });
  } else {
    response = NextResponse.next({
        request: {
          headers: requestHeaders,
        },
      });
  }

  // Add Security Headers
  response.headers.set('X-DNS-Prefetch-Control', 'on');
  response.headers.set('Strict-Transport-Security', 'max-age=63072000; includeSubDomains; preload');
  response.headers.set('X-Frame-Options', 'SAMEORIGIN');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('Referrer-Policy', 'origin-when-cross-origin');

  return response;
}

export default proxy;

export const config = {
  matcher: [
    '/((?!api|oai|_next/static|_next/image|favicon.ico|uploads|.*\\.(?:svg|png|jpg|jpeg|gif|webp|css|js|woff2?|ico|json)).*)',
  ],
};
