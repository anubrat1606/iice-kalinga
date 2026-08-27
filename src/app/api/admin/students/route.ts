import { NextResponse } from "next/server";
import { guard } from "@/lib/auth/guard";
import { ADMIN_ROLES } from "@/lib/auth/rbac";
import { isDbConfigured, connectDB } from "@/lib/db/mongoose";
import { students as seed } from "@/data/admin-students";
import { generateTxnId } from "@/lib/finance";

export const runtime = "nodejs";

function generateStudentId(): string {
  return `STU-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
}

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
  const { Payment } = await import("@/models/Payment");
  const { writeAudit } = await import("@/models/AuditLog");

  // Generate the studentId server-side (never trust the client's random id — a
  // collision there would silently fail the create, since the UI is optimistic).
  // Retry on the rare unique-index collision instead of erroring out.
  let student;
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      student = await Student.create({
        studentId: generateStudentId(),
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
      break;
    } catch (e: unknown) {
      const dup = (e as { code?: number }).code === 11000;
      if (!dup || attempt === 4) throw e;
    }
  }
  await writeAudit({ actor: user.name, role: user.role, action: "create", target: `Student · ${student.name}` });

  // An initial "paid now" amount at enrolment is a real collection — record it on the
  // finance ledger too, so Finance/Reports don't under-count revenue that already happened.
  const initialPaid = Number(body.feesPaid) || 0;
  if (initialPaid > 0) {
    await Payment.create({
      paymentId: generateTxnId(),
      student: student._id,
      studentName: student.name,
      course: student.course,
      amount: initialPaid,
      type: "payment",
      method: "Cash",
      status: "success",
      date: new Date().toISOString().slice(0, 10),
      note: "Initial payment at enrolment",
    });
  }

  return NextResponse.json({ ok: true, student }, { status: 201 });
}
