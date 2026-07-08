import { cookies } from "next/headers";
import { SESSION_COOKIE, signSession, verifySession, type SessionPayload } from "@/lib/auth/jwt";

const MAX_AGE = 60 * 60 * 24 * 7; // 7 days

export async function createSession(payload: SessionPayload, remember = true) {
  const token = await signSession(payload);
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    // "Keep me signed in" → persistent 7-day cookie; otherwise a session cookie
    // (no maxAge) that the browser clears when it closes.
    ...(remember ? { maxAge: MAX_AGE } : {}),
  });
}

export async function clearSession() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}

/**
 * Guard for protected server layouts/pages. Redirects to /login when there's no
 * valid, single-active session (e.g. superseded by a login on another device).
 * Skipped entirely in the open demo (ENFORCE_AUTH === "false").
 */
export async function requireActiveSession(): Promise<SessionPayload> {
  const session = await getActiveSession();
  if (!session && process.env.ENFORCE_AUTH === "false") {
    return { sub: "demo", email: "demo@iice.dev", role: "admin", name: "Demo" };
  }
  if (!session) {
    const { redirect } = await import("next/navigation");
    redirect("/login?reason=session");
  }
  return session as SessionPayload;
}

export async function getSession(): Promise<SessionPayload | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifySession(token);
}

/**
 * Like {@link getSession} but also enforces the single-active-session rule:
 * returns null if the token's session id no longer matches the user's current
 * one (i.e. they logged in elsewhere), or the account was suspended.
 *
 * Falls back to the plain JWT session for demo accounts, legacy tokens without a
 * session id, when no DB is configured, or on a transient DB error — so a hiccup
 * never locks everyone out.
 */
export async function getActiveSession(): Promise<SessionPayload | null> {
  const session = await getSession();
  if (!session) return null;
  if (!session.sid || session.sub.startsWith("demo-")) return session;

  const { isDbConfigured, connectDB } = await import("@/lib/db/mongoose");
  if (!isDbConfigured()) return session;

  try {
    await connectDB();
    const { User } = await import("@/models/User");
    const user = await User.findById(session.sub).select("+sessionId");
    if (!user || user.status === "suspended") return null;
    if (user.sessionId && user.sessionId !== session.sid) return null; // superseded by a newer login
    return session;
  } catch {
    return session; // DB hiccup → trust the valid JWT rather than lock everyone out
  }
}
