import { NextResponse } from "next/server";
import { guard } from "@/lib/auth/guard";
import { isDbConfigured, connectDB } from "@/lib/db/mongoose";

export const runtime = "nodejs";

/** Only top-tier admins may create or manage staff login accounts. */
const STAFF_MGMT_ROLES = ["super_admin", "admin"] as const;

/** Roles an admin can assign to a staff account (never "student" here). */
const ASSIGNABLE_ROLES = ["admin", "counselor", "faculty", "finance"] as const;

function serialize(u: any) {
  return {
    id: String(u._id),
    name: u.name,
    email: u.email,
    role: u.role,
    status: u.status || "active",
    emailVerified: !!u.emailVerified,
    lastLoginAt: u.lastLoginAt ? new Date(u.lastLoginAt).toISOString() : null,
    createdAt: u.createdAt ? new Date(u.createdAt).toISOString() : null,
  };
}

export async function GET() {
  const { response } = await guard(STAFF_MGMT_ROLES);
  if (response) return response;
  if (!isDbConfigured()) {
    return NextResponse.json({ ok: false, message: "Connect MONGODB_URL to manage staff.", staff: [] }, { status: 503 });
  }

  await connectDB();
  const { User } = await import("@/models/User");
  const docs = await User.find({ role: { $ne: "student" } }).sort({ createdAt: -1 }).limit(500).lean();
  return NextResponse.json({ ok: true, staff: (docs as any[]).map(serialize) });
}

export async function POST(req: Request) {
  const { user, response } = await guard(STAFF_MGMT_ROLES);
  if (response) return response;
  if (!isDbConfigured()) {
    return NextResponse.json({ ok: false, message: "Connect MONGODB_URL to add staff." }, { status: 503 });
  }

  const body = await req.json().catch(() => null);
  const name = String(body?.name || "").trim();
  const email = String(body?.email || "").trim().toLowerCase();
  const password = String(body?.password || "");
  const role = String(body?.role || "");

  if (!name || !email) return NextResponse.json({ ok: false, message: "Name and email are required." }, { status: 400 });
  if (!(ASSIGNABLE_ROLES as readonly string[]).includes(role)) {
    return NextResponse.json({ ok: false, message: "Pick a valid role." }, { status: 400 });
  }
  if (password.length < 8) return NextResponse.json({ ok: false, message: "Password must be at least 8 characters." }, { status: 400 });

  await connectDB();
  const { User } = await import("@/models/User");
  const { hashPassword } = await import("@/lib/auth/password");
  const { writeAudit } = await import("@/models/AuditLog");

  const existing = await User.findOne({ email });
  if (existing) return NextResponse.json({ ok: false, message: "An account with that email already exists." }, { status: 409 });

  const created = await User.create({
    name,
    email,
    passwordHash: await hashPassword(password),
    role,
    status: "active",
    emailVerified: true, // admin-provisioned accounts are pre-verified
  });

  await writeAudit({ actor: user.name, role: user.role, action: "create", target: `Staff · ${name} (${role})` });
  return NextResponse.json({ ok: true, staff: serialize(created.toObject()) }, { status: 201 });
}
