import { NextResponse } from "next/server";
import { guard } from "@/lib/auth/guard";
import { ADMIN_ROLES } from "@/lib/auth/rbac";
import { isDbConfigured, connectDB } from "@/lib/db/mongoose";
import { students as seed } from "@/data/admin-students";

export const runtime = "nodejs";

export async function GET() {
  const { response } = await guard(ADMIN_ROLES);
  if (response) return response;

  if (isDbConfigured()) {
    await connectDB();
    const { Student } = await import("@/models/Student");
    const docs = await Student.find().sort({ createdAt: -1 }).limit(500).lean();
    return NextResponse.json({ ok: true, source: "db", students: docs });
  }
  return NextResponse.json({ ok: true, source: "seed", students: seed });
}

export async function POST(req: Request) {
  const { user, response } = await guard(ADMIN_ROLES);
  if (response) return response;
  if (!isDbConfigured()) {
    return NextResponse.json({ ok: false, message: "Connect MONGODB_URL to add students." }, { status: 503 });
  }

  const body = await req.json().catch(() => null);
  if (!body?.name || !body?.email) {
    return NextResponse.json({ ok: false, message: "Name and email are required." }, { status: 400 });
  }

  await connectDB();
  const { Student } = await import("@/models/Student");
  const { writeAudit } = await import("@/models/AuditLog");

  const student = await Student.create({
    studentId: body.id || `STU-${Math.floor(1000 + Math.random() * 8999)}`,
    name: body.name,
    email: body.email,
    phone: body.phone,
    city: body.city,
    course: body.course,
    batch: body.batch || "Unassigned",
    status: body.status || "active",
    attendance: body.attendance ?? 100,
    feesTotal: body.feesTotal ?? 0,
    feesPaid: body.feesPaid ?? 0,
    courses: body.courses?.length ? body.courses : [body.course].filter(Boolean),
  });
  await writeAudit({ actor: user.name, role: user.role, action: "create", target: `Student · ${student.name}` });
  return NextResponse.json({ ok: true, student }, { status: 201 });
}
