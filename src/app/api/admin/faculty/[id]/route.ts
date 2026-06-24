import { NextResponse } from "next/server";
import { guard } from "@/lib/auth/guard";
import { ADMIN_ROLES } from "@/lib/auth/rbac";
import { isDbConfigured, connectDB } from "@/lib/db/mongoose";

export const runtime = "nodejs";

const EDITABLE = ["name", "email", "phone", "department", "designation"] as const;

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { user, response } = await guard(ADMIN_ROLES);
  if (response) return response;
  if (!isDbConfigured()) {
    return NextResponse.json({ ok: false, message: "Connect MONGODB_URL to update faculty." }, { status: 503 });
  }

  const { id } = await params;
  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ ok: false, message: "Invalid request." }, { status: 400 });

  await connectDB();
  const { Faculty } = await import("@/models/Faculty");
  const { writeAudit } = await import("@/models/AuditLog");

  const member = await Faculty.findOne({ facultyId: id });
  if (!member) return NextResponse.json({ ok: false, message: "Faculty not found." }, { status: 404 });

  if (body.action === "status") {
    const before = member.status;
    member.status = body.value === "suspended" ? "suspended" : "active";
    await member.save();
    await writeAudit({ actor: user.name, role: user.role, action: body.value === "suspended" ? "suspend" : "update", target: `Faculty · ${member.name}`, field: "Status", before, after: member.status });
  } else {
    for (const k of EDITABLE) if (k in body) (member as any)[k] = body[k];
    await member.save();
    await writeAudit({ actor: user.name, role: user.role, action: "update", target: `Faculty · ${member.name}` });
  }

  return NextResponse.json({ ok: true, faculty: member });
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { user, response } = await guard(ADMIN_ROLES);
  if (response) return response;
  if (!isDbConfigured()) {
    return NextResponse.json({ ok: false, message: "Connect MONGODB_URL to delete faculty." }, { status: 503 });
  }

  const { id } = await params;
  await connectDB();
  const { Faculty } = await import("@/models/Faculty");
  const { writeAudit } = await import("@/models/AuditLog");

  const member = await Faculty.findOneAndDelete({ facultyId: id });
  if (!member) return NextResponse.json({ ok: false, message: "Faculty not found." }, { status: 404 });
  await writeAudit({ actor: user.name, role: user.role, action: "delete", target: `Faculty · ${member.name}` });

  return NextResponse.json({ ok: true });
}
