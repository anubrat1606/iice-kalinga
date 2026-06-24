import { NextResponse } from "next/server";
import { getCurrentUser, requireRole, UnauthorizedError } from "@/lib/auth/rbac";
import type { SessionPayload } from "@/lib/auth/jwt";

// Secure by default (matches middleware): admin APIs require a real session
// unless ENFORCE_AUTH is explicitly "false" (open demo). The synthetic actor is
// only used in that opt-in demo mode for audit attribution.
const DEMO_ACTOR: SessionPayload = {
  sub: "demo",
  email: "admin@iice.dev",
  role: "admin",
  name: "Admin",
};

/**
 * Gate a route handler behind a set of roles.
 * Returns the session user, or a ready-to-return 401/403 response.
 *
 *   const { user, response } = await guard(ADMIN_ROLES);
 *   if (response) return response;
 */
export async function guard(
  roles: readonly string[],
): Promise<{ user: SessionPayload; response: null } | { user: null; response: NextResponse }> {
  if (process.env.ENFORCE_AUTH === "false") {
    const user = await getCurrentUser();
    return { user: user ?? DEMO_ACTOR, response: null };
  }

  try {
    const user = await requireRole(roles);
    return { user, response: null };
  } catch (e) {
    if (e instanceof UnauthorizedError) {
      return { user: null, response: NextResponse.json({ ok: false, message: e.message }, { status: e.status }) };
    }
    throw e;
  }
}
