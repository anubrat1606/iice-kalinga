import { NextResponse } from "next/server";
import { guard } from "@/lib/auth/guard";
import { ADMIN_ROLES } from "@/lib/auth/rbac";
import { isDbConfigured, connectDB } from "@/lib/db/mongoose";

export const runtime = "nodejs";

function generateStudentId(): string {
  return `STU-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
}

interface ImportRow {
  id?: string;
  name?: string;
  email?: string;
  phone?: string;
  city?: string;
  course?: string;
  batch?: string;
  status?: string;
  attendance?: number;
  feesTotal?: number;
  feesPaid?: number;
  courses?: string[];
}

export async function POST(req: Request) {
  const { user, response } = await guard(ADMIN_ROLES);
  if (response) return response;
  if (!isDbConfigured()) {
    return NextResponse.json({ ok: false, message: "Connect MONGODB_URL to import students." }, { status: 503 });
  }

  const body = await req.json().catch(() => null);
  const rows: ImportRow[] = Array.isArray(body?.students) ? body.students : [];
  const valid = rows.filter((r) => r?.name && r?.email);
  if (!valid.length) {
    return NextResponse.json({ ok: false, message: "No valid students to import." }, { status: 400 });
  }

  await connectDB();
  const { Student } = await import("@/models/Student");
  const { writeAudit } = await import("@/models/AuditLog");

  const docs = valid.map((r) => ({
    studentId: generateStudentId(),
    name: r.name,
    email: r.email,
    phone: r.phone,
    city: r.city,
    course: r.course,
    batch: r.batch || "Unassigned",
    status: r.status || "active",
    attendance: r.attendance ?? 100,
    feesTotal: r.feesTotal ?? 0,
    feesPaid: r.feesPaid ?? 0,
    courses: r.courses?.length ? r.courses : [r.course].filter(Boolean),
  }));

  // ordered:false → one bad row (e.g. duplicate email) doesn't abort the whole import.
  const created = await Student.insertMany(docs, { ordered: false });
  await writeAudit({ actor: user.name, role: user.role, action: "create", target: `Imported ${created.length} students` });
  return NextResponse.json({ ok: true, count: created.length }, { status: 201 });
}
