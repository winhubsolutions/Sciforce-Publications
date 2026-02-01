import { UserWithRoles } from "./auth";
import { Role } from "@prisma/client";
import { getCurrentUser } from "./auth";
// import { redirect } from "next/navigation";

/**
 * Check if a user has specific roles for a journal
 */
export function hasJournalRole(
  user: { roles: { journalId: string; role: string }[]; isSiteAdmin?: boolean } | null | undefined,
  journalId: string,
  allowedRoles: Role[]
): boolean {
  if (!user) return false;
  if (user.isSiteAdmin) return true;
  return user.roles.some(
    (r) => r.journalId === journalId && allowedRoles.includes(r.role as Role)
  );
}

/**
 * Server Action Guard: Ensure user has permission, unauthorized redirects or throws
 */
export async function requireJournalPermission(
  journalId: string,
  allowedRoles: Role[]
): Promise<UserWithRoles> {
  const user = await getCurrentUser();

  if (!user) {
    throw new Error("Unauthorized: Not logged in");
  }

  if (user.isSiteAdmin) {
    return user;
  }

  const hasRole = user.roles.some(
    (r) => r.journalId === journalId && allowedRoles.includes(r.role as Role)
  );

  if (!hasRole) {
    throw new Error("Forbidden: Insufficient permissions");
  }

  return user;
}

/**
 * Check if user is site-wide admin
 */
export async function requireSiteAdmin(): Promise<UserWithRoles> {
  const user = await getCurrentUser();
  if (!user || !user.isSiteAdmin) {
    throw new Error("Forbidden: Site Admin access required");
  }
  return user;
}
