import { getActiveSession } from "@/lib/auth/session";
import type { SessionPayload } from "@/lib/auth/jwt";

export const ADMIN_ROLES = ["super_admin", "admin", "counselor", "finance"] as const;
export const STAFF_ROLES = [...ADMIN_ROLES, "faculty"] as const;

export function canAccessAdmin(role: string) {
  return (ADMIN_ROLES as readonly string[]).includes(role);
}

export function homeForRole(role: string) {
  if ((ADMIN_ROLES as readonly string[]).includes(role)) return "/admin";
  if (role === "faculty") return "/faculty";
  return "/student/dashboard";
}

/** Returns the (single-active-session-validated) session or null. */
export async function getCurrentUser(): Promise<SessionPayload | null> {
  return getActiveSession();
}

/** Throws a 401-style sentinel when the user lacks one of the allowed roles. */
export class UnauthorizedError extends Error {
  status: number;
  constructor(status: 401 | 403) {
    super(status === 401 ? "Not authenticated" : "Forbidden");
    this.status = status;
  }
}

export async function requireRole(allowed: readonly string[]): Promise<SessionPayload> {
  const user = await getCurrentUser();
  if (!user) throw new UnauthorizedError(401);
  if (!allowed.includes(user.role)) throw new UnauthorizedError(403);
  return user;
}
