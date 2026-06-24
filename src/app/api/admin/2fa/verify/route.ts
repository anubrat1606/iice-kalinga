import { NextResponse } from "next/server";
import { guard } from "@/lib/auth/guard";
import { ADMIN_ROLES } from "@/lib/auth/rbac";
import { verifyTotp } from "@/lib/auth/totp";
import { isDbConfigured, connectDB } from "@/lib/db/mongoose";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const { user, response } = await guard(ADMIN_ROLES);
  if (response) return response;

  let body: { secret?: string; code?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, message: "Invalid request." }, { status: 400 });
  }

  if (!body.secret || !body.code) {
    return NextResponse.json({ ok: false, message: "Missing secret or code." }, { status: 400 });
  }

  if (!verifyTotp(body.secret, body.code)) {
    return NextResponse.json(
      { ok: false, message: "That code isn't right. Check your authenticator app and try again." },
      { status: 400 },
    );
  }

  if (isDbConfigured()) {
    try {
      await connectDB();
      const { User } = await import("@/models/User");
      const { writeAudit } = await import("@/models/AuditLog");
      await User.updateOne(
        { email: user.email },
        { $set: { twoFactorEnabled: true, twoFactorSecret: body.secret } },
      );
      await writeAudit({ actor: user.name, role: user.role, action: "update", target: `2FA enabled · ${user.email}` });
      return NextResponse.json({ ok: true, message: "Two-factor authentication is now enabled." });
    } catch {
      return NextResponse.json({ ok: false, message: "Service unavailable. Please try again." }, { status: 503 });
    }
  }

  // Demo mode — code verified against the secret; persistence activates with MONGODB_URL.
  return NextResponse.json({ ok: true, message: "Two-factor authentication is now enabled." });
}
