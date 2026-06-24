import { NextResponse } from "next/server";
import { guard } from "@/lib/auth/guard";
import { ADMIN_ROLES } from "@/lib/auth/rbac";
import { isDbConfigured, connectDB } from "@/lib/db/mongoose";

export const runtime = "nodejs";

const EDITABLE = ["name", "email", "phone", "city", "course", "batch", "attendance", "feesPaid", "feesTotal"] as const;

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { user, response } = await guard(ADMIN_ROLES);
  if (response) return response;
  if (!isDbConfigured()) {
    return NextResponse.json({ ok: false, message: "Connect MONGODB_URL to update students." }, { status: 503 });
  }

  const { id } = await params;
  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ ok: false, message: "Invalid request." }, { status: 400 });

  await connectDB();
  const { Student } = await import("@/models/Student");
  const { writeAudit } = await import("@/models/AuditLog");

  const student = await Student.findOne({ studentId: id });
  if (!student) return NextResponse.json({ ok: false, message: "Student not found." }, { status: 404 });

  if (body.action === "status") {
    const before = student.status;
    student.status = body.value === "suspended" ? "suspended" : "active";
    await student.save();
    await writeAudit({ actor: user.name, role: user.role, action: body.value === "suspended" ? "suspend" : "update", target: `Student · ${student.name}`, field: "Status", before, after: student.status });
  } else {
    for (const k of EDITABLE) if (k in body) (student as any)[k] = body[k];
    await student.save();
    await writeAudit({ actor: user.name, role: user.role, action: "update", target: `Student · ${student.name}` });
  }

  return NextResponse.json({ ok: true, student });
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { user, response } = await guard(ADMIN_ROLES);
  if (response) return response;
  if (!isDbConfigured()) {
    return NextResponse.json({ ok: false, message: "Connect MONGODB_URL to delete students." }, { status: 503 });
  }

  const { id } = await params;
  await connectDB();
  const { Student } = await import("@/models/Student");
  const { writeAudit } = await import("@/models/AuditLog");

  const student = await Student.findOneAndDelete({ studentId: id });
  if (!student) return NextResponse.json({ ok: false, message: "Student not found." }, { status: 404 });
  await writeAudit({ actor: user.name, role: user.role, action: "delete", target: `Student · ${student.name}` });

  return NextResponse.json({ ok: true });
}
