import { NextResponse } from "next/server";
import { guard } from "@/lib/auth/guard";
import { isDbConfigured, connectDB } from "@/lib/db/mongoose";

export const runtime = "nodejs";

const STAFF_MGMT_ROLES = ["super_admin", "admin"] as const;
const ASSIGNABLE_ROLES = ["admin", "counselor", "faculty", "finance"] as const;

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { user, response } = await guard(STAFF_MGMT_ROLES);
  if (response) return response;
  if (!isDbConfigured()) {
    return NextResponse.json({ ok: false, message: "Connect MONGODB_URL to manage staff." }, { status: 503 });
  }

  const { id } = await params;
  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ ok: false, message: "Invalid request." }, { status: 400 });

  await connectDB();
  const { User } = await import("@/models/User");
  const { hashPassword } = await import("@/lib/auth/password");
  const { writeAudit } = await import("@/models/AuditLog");

  const target = await User.findById(id);
  if (!target || target.role === "student") {
    return NextResponse.json({ ok: false, message: "Staff member not found." }, { status: 404 });
  }

  const isSelf = String(target._id) === String(user.sub);
  const changes: string[] = [];

  if (body.role !== undefined) {
    if (!(ASSIGNABLE_ROLES as readonly string[]).includes(String(body.role))) {
      return NextResponse.json({ ok: false, message: "Pick a valid role." }, { status: 400 });
    }
    if (isSelf) return NextResponse.json({ ok: false, message: "You can't change your own role." }, { status: 400 });
    target.role = body.role;
    changes.push(`role→${body.role}`);
  }

  if (body.status !== undefined) {
    if (!["active", "suspended"].includes(String(body.status))) {
      return NextResponse.json({ ok: false, message: "Invalid status." }, { status: 400 });
    }
    if (isSelf && body.status === "suspended") {
      return NextResponse.json({ ok: false, message: "You can't suspend your own account." }, { status: 400 });
    }
    target.status = body.status;
    changes.push(`status→${body.status}`);
  }

  if (body.password) {
    if (String(body.password).length < 8) {
      return NextResponse.json({ ok: false, message: "Password must be at least 8 characters." }, { status: 400 });
    }
    target.passwordHash = await hashPassword(String(body.password));
    // Invalidate the staff member's active sessions after a password reset.
    target.sessionId = (await import("crypto")).randomUUID();
    changes.push("password reset");
  }

  if (!changes.length) return NextResponse.json({ ok: false, message: "Nothing to update." }, { status: 400 });

  await target.save();
  await writeAudit({ actor: user.name, role: user.role, action: "update", target: `Staff · ${target.name} (${changes.join(", ")})` });
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { user, response } = await guard(STAFF_MGMT_ROLES);
  if (response) return response;
  if (!isDbConfigured()) {
    return NextResponse.json({ ok: false, message: "Connect MONGODB_URL to manage staff." }, { status: 503 });
  }

  const { id } = await params;
  await connectDB();
  const { User } = await import("@/models/User");
  const { writeAudit } = await import("@/models/AuditLog");

  const target = await User.findById(id);
  if (!target || target.role === "student") {
    return NextResponse.json({ ok: false, message: "Staff member not found." }, { status: 404 });
  }
  if (String(target._id) === String(user.sub)) {
    return NextResponse.json({ ok: false, message: "You can't delete your own account." }, { status: 400 });
  }

  await User.deleteOne({ _id: target._id });
  await writeAudit({ actor: user.name, role: user.role, action: "delete", target: `Staff · ${target.name}` });
  return NextResponse.json({ ok: true });
}
