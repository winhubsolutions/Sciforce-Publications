import { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      roles?: Array<{
        role: string;
        journalId: string;
        journalName: string;
      }>;
    } & DefaultSession["user"];
  }

  interface User {
    id: string;
    email: string;
    name: string;
    roles?: Array<{
      role: string;
      journalId: string;
      journalName: string;
    }>;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    roles?: Array<{
      role: string;
      journalId: string;
      journalName: string;
    }>;
  }
}
