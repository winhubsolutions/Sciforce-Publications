import "next-auth";
import "next-auth/jwt";

declare module "next-auth" {
  interface User {
    id: string;
    isSiteAdmin?: boolean;
    isSuperUser?: boolean;
    requires2FA?: boolean;
    roles?: {
      role: string;
      journalId: string;
      journalName: string;
    }[];
  }

  interface Session {
    user: User;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    isSiteAdmin?: boolean;
    isSuperUser?: boolean;
    requires2FA?: boolean;
    roles?: {
      role: string;
      journalId: string;
      journalName: string;
    }[];
  }
}
