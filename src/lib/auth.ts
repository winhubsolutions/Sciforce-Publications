import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { User, UserJournalRole, Journal } from "@prisma/client";

export type UserWithRoles = User & {
  twoFactorEnabled: boolean;
  twoFactorSecret: string | null;
  twoFactorBackupCodes: string | null;
  roles: (UserJournalRole & {
    journal: Journal;
  })[];
};

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        // Find user by email
        const user = await prisma.user.findUnique({
          where: { email: credentials.email },
          include: {
            roles: {
              include: {
                journal: true
              }
            }
          }
        }) as UserWithRoles | null;

        if (!user) {
          return null;
        }

        // Verify password
        const isValidPassword = await bcrypt.compare(
          credentials.password,
          user.passwordHash
        );

        if (!isValidPassword) {
          return null;
        }

        // Check 2FA
        if (user.twoFactorEnabled) {
          return {
            id: user.id,
            email: user.email,
            name: user.fullName,
            requires2FA: true,
          };
        }

        // Return user object (will be stored in session)
        return {
          id: user.id,
          email: user.email,
          name: user.fullName,
          isSiteAdmin: user.isSiteAdmin,
          roles: user.roles.map(r => ({
            role: r.role,
            journalId: r.journalId,
            journalName: r.journal.name
          }))
        };
      }
    })
  ],
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      // Add user data to token on sign in
      if (user) {
        token.id = user.id;
        token.isSiteAdmin = user.isSiteAdmin;
        token.roles = user.roles;
        token.requires2FA = user.requires2FA;
      }
      
      // Handle session updates (e.g. after 2FA verification)
      if (trigger === "update" && session?.verified2FA) {
        token.requires2FA = false;
      }
      
      return token;
    },
    async session({ session, token }) {
      // Add user data to session
      if (token && session.user) {
        session.user.id = token.id;
        session.user.isSiteAdmin = token.isSiteAdmin;
        session.user.roles = token.roles;
        session.user.requires2FA = token.requires2FA;
      }
      return session;
    }
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  session: {
    strategy: "jwt" as const,
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  secret: process.env.NEXTAUTH_SECRET || "your-secret-key-change-in-production",
};

// Helper to get current user from session
export async function getCurrentUser(): Promise<UserWithRoles | null> {
  const session = await getServerSession(authOptions);
  
  if (!session?.user) {
    return null;
  }

  const userId = session.user.id;
  
  if (!userId) {
    return null;
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      roles: {
        include: {
          journal: true
        }
      }
    }
  }) as UserWithRoles | null;

  return user;
}
