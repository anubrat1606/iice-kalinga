import { NextResponse } from "next/server";
import crypto from "crypto";
import { isEmail } from "@/lib/validation";
import { isDbConfigured, connectDB } from "@/lib/db/mongoose";
import { verifyPassword } from "@/lib/auth/password";
import { createSession } from "@/lib/auth/session";
import { rateLimit, clientIp } from "@/lib/rate-limit";
import { demoUsers, roleHome } from "@/data/demo-users";
import type { Role } from "@/config/site";

export const runtime = "nodejs";

// Brute-force guard: 10 attempts / 5 min / IP.
const MAX_ATTEMPTS = 10;
const WINDOW_MS = 5 * 60 * 1000;

export async function POST(req: Request) {
  const ip = clientIp(req);
  const limited = rateLimit(`login:${ip}`, MAX_ATTEMPTS, WINDOW_MS);
  if (!limited.ok) {
    return NextResponse.json(
      { ok: false, message: "Too many login attempts. Please try again in a few minutes." },
      { status: 429, headers: { "Retry-After": String(limited.retryAfter) } },
    );
  }

  let body: { email?: string; password?: string; remember?: boolean };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, message: "Invalid request." }, { status: 400 });
  }

  const email = (body.email || "").trim().toLowerCase();
  const password = body.password || "";
  const remember = body.remember === true; // session-only unless "Keep me signed in" is checked
  if (!isEmail(email) || !password) {
    return NextResponse.json({ ok: false, message: "Please enter a valid email and password." }, { status: 400 });
  }

  // ── Live mode: authenticate against the database ──
  if (isDbConfigured()) {
    try {
      await connectDB();
      const { User } = await import("@/models/User");
      const { writeAudit } = await import("@/models/AuditLog");
      const user = await User.findOne({ email }).select("+passwordHash");
      if (!user || user.status === "suspended" || !(await verifyPassword(password, user.passwordHash))) {
        return NextResponse.json({ ok: false, message: "We couldn't find an account with those credentials." }, { status: 401 });
      }
      // Rotate the single-active-session id: any session on another device that
      // still holds the previous id is invalidated on its next request.
      const sid = crypto.randomUUID();
      user.sessionId = sid;
      user.lastLoginAt = new Date();
      await user.save();
      await createSession({ sub: String(user._id), email: user.email, role: user.role, name: user.name, sid }, remember);
      await writeAudit({ actor: user.name, role: user.role, action: "login", target: "Admin console", ip: clientIp(req) });
      return NextResponse.json({
        ok: true,
        user: { name: user.name, email: user.email, role: user.role },
        redirect: roleHome[user.role as Role] ?? "/",
      });
    } catch {
      return NextResponse.json({ ok: false, message: "Service unavailable. Please try again." }, { status: 503 });
    }
  }

  // ── Demo mode (no MONGODB_URL): seeded accounts ──
  const demo = demoUsers.find((u) => u.email === email && u.password === password);
  if (!demo) {
    return NextResponse.json({ ok: false, message: "We couldn't find an account with those credentials." }, { status: 401 });
  }
  await createSession({ sub: `demo-${demo.role}`, email: demo.email, role: demo.role, name: demo.name }, remember);
  return NextResponse.json({
    ok: true,
    user: { name: demo.name, email: demo.email, role: demo.role },
    redirect: roleHome[demo.role],
  });
}
