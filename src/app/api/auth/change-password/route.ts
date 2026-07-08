import { NextResponse } from "next/server";
import crypto from "crypto";
import { getCurrentUser } from "@/lib/auth/rbac";
import { isDbConfigured, connectDB } from "@/lib/db/mongoose";
import { verifyPassword, hashPassword } from "@/lib/auth/password";
import { createSession } from "@/lib/auth/session";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ ok: false, message: "You must be signed in." }, { status: 401 });
  }

  let body: { currentPassword?: string; newPassword?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, message: "Invalid request." }, { status: 400 });
  }

  const currentPassword = body.currentPassword || "";
  const newPassword = body.newPassword || "";
  if (newPassword.length < 8) {
    return NextResponse.json({ ok: false, message: "New password must be at least 8 characters." }, { status: 400 });
  }
  if (newPassword === currentPassword) {
    return NextResponse.json({ ok: false, message: "New password must be different from your current one." }, { status: 400 });
  }

  if (!isDbConfigured()) {
    return NextResponse.json({ ok: false, message: "Connect MONGODB_URL to change passwords." }, { status: 503 });
  }

  await connectDB();
  const { User } = await import("@/models/User");
  const { writeAudit } = await import("@/models/AuditLog");

  // passwordHash is select:false on the model — explicitly include it.
  const dbUser = await User.findOne({ email: user.email }).select("+passwordHash");
  if (!dbUser) {
    return NextResponse.json({ ok: false, message: "Account not found." }, { status: 404 });
  }

  const valid = await verifyPassword(currentPassword, dbUser.passwordHash);
  if (!valid) {
    return NextResponse.json({ ok: false, message: "Your current password is incorrect." }, { status: 400 });
  }

  dbUser.passwordHash = await hashPassword(newPassword);
  // Rotate the session on password change: this logs out every other device.
  const sid = crypto.randomUUID();
  dbUser.sessionId = sid;
  await dbUser.save();
  // Re-issue this device's cookie with the new session id so the current user
  // stays signed in while other devices are invalidated.
  await createSession({ sub: String(dbUser._id), email: dbUser.email, role: dbUser.role, name: dbUser.name, sid }, true);
  await writeAudit({ actor: user.name, role: user.role, action: "update", target: `Password changed · ${user.email}` });

  return NextResponse.json({ ok: true, message: "Password updated successfully." });
}
