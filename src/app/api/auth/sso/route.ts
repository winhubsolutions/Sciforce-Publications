import { NextRequest, NextResponse } from "next/server";
import { encode, decode } from "next-auth/jwt";
import prisma from "@/lib/prisma";


const SECRET = process.env.NEXTAUTH_SECRET || "your-secret-key-change-in-production";

export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get("token");

  if (!token) {
    return NextResponse.redirect(new URL("/login?error=ValidTokenRequired", req.url));
  }

  try {
    // 1. Decode the temporary token
    // We expect a payload like { userId: '...', validUntil: timestamp }
    // Using the same secret as NextAuth
    const payload = await decode({ token, secret: SECRET, salt: 'sso-custom-salt' });

    if (!payload?.sub || !payload.validUntil || Date.now() > (payload.validUntil as number)) {
         return NextResponse.redirect(new URL("/login?error=TokenExpired", req.url));
    }

    // 2. Fetch the full user to reconstruct the session
    const user = await prisma.user.findUnique({
      where: { id: payload.sub as string },
      include: {
         roles: {
           include: {
             journal: true
           }
         }
      }
    });

    if (!user) {
         return NextResponse.redirect(new URL("/login?error=UserNotFound", req.url));
    }

    // 3. Construct the NEW session token payload
    const isProduction = process.env.NODE_ENV === "production";
    const cookieName = isProduction ? "__Secure-next-auth.session-token" : "next-auth.session-token";

    const sessionToken = await encode({
      secret: SECRET,
      token: {
        sub: user.id,
        id: user.id,
        email: user.email,
        name: user.fullName,
        isSiteAdmin: user.isSiteAdmin,
        roles: user.roles.map(r => ({
           role: r.role,
           journalId: r.journalId,
           journalName: r.journal.name
        })),
        requires2FA: false
      },
      maxAge: 30 * 24 * 60 * 60 // 30 days
    });

    // 4. Set the cookie
    const host = req.headers.get("host") || "";
    // If we're on a Vercel/Production domain, use https. Otherwise http.
    const protocol = (host.includes("vercel.app") || host.includes("nistpay.in") || isProduction) ? "https" : "http";
    
    const redirectUrl = host ? `${protocol}://${host}/dashboard` : new URL("/dashboard", req.url);
    
    const response = NextResponse.redirect(redirectUrl);
    
    response.cookies.set(cookieName, sessionToken, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      secure: isProduction,
    });

    return response;

  } catch (error) {
    console.error("SSO Error:", error);
    return NextResponse.redirect(new URL("/login?error=SSOFailed", req.url));
  }
}
