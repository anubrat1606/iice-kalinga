import { NextResponse } from "next/server";
import crypto from "crypto";
import { isDbConfigured, connectDB } from "@/lib/db/mongoose";
import { verifyActionToken } from "@/lib/auth/tokens";

export const runtime = "nodejs";

export async function POST(req: Request) {
  let body: { token?: string; password?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, message: "Invalid request." }, { status: 400 });
  }

  const password = body.password || "";
  if (!body.token) {
    return NextResponse.json({ ok: false, message: "Missing reset token." }, { status: 400 });
  }
  if (password.length < 8) {
    return NextResponse.json({ ok: false, message: "Password must be at least 8 characters." }, { status: 400 });
  }

  const email = await verifyActionToken(body.token, "reset");
  if (!email) {
    return NextResponse.json({ ok: false, message: "This reset link is invalid or has expired." }, { status: 400 });
  }

  if (isDbConfigured()) {
    try {
      await connectDB();
      const { User } = await import("@/models/User");
      const { hashPassword } = await import("@/lib/auth/password");
      const { writeAudit } = await import("@/models/AuditLog");

      const user = await User.findOne({ email });
      if (!user) {
        return NextResponse.json({ ok: false, message: "Account not found." }, { status: 404 });
      }
      user.passwordHash = await hashPassword(password);
      // Invalidate every existing session; the user must sign in fresh.
      user.sessionId = crypto.randomUUID();
      await user.save();
      await writeAudit({ actor: user.name, role: user.role, action: "update", target: `Password reset · ${email}` });
      return NextResponse.json({ ok: true, message: "Your password has been reset. You can now sign in." });
    } catch {
      return NextResponse.json({ ok: false, message: "Service unavailable. Please try again." }, { status: 503 });
    }
  }

  // Demo mode — token verified; persistence activates once MONGODB_URL is set.
  return NextResponse.json({ ok: true, message: "Your password has been reset. You can now sign in." });
}
