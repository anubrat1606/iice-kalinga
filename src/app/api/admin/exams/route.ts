import { NextResponse } from "next/server";
import { guard } from "@/lib/auth/guard";
import { ADMIN_ROLES } from "@/lib/auth/rbac";
import { isDbConfigured, connectDB } from "@/lib/db/mongoose";
import { exams as seed } from "@/data/admin-exams";

export const runtime = "nodejs";

export async function GET() {
  const { response } = await guard(ADMIN_ROLES);
  if (response) return response;

  if (isDbConfigured()) {
    await connectDB();
    const { Exam } = await import("@/models/Exam");
    const docs = await Exam.find().sort({ createdAt: -1 }).limit(500).lean();
    return NextResponse.json({ ok: true, source: "db", exams: docs });
  }
  return NextResponse.json({ ok: true, source: "seed", exams: seed });
}

export async function POST(req: Request) {
  const { user, response } = await guard(ADMIN_ROLES);
  if (response) return response;
  if (!isDbConfigured()) {
    return NextResponse.json({ ok: false, message: "Connect MONGODB_URL to create exams." }, { status: 503 });
  }

  const body = await req.json().catch(() => null);
  if (!body?.title) {
    return NextResponse.json({ ok: false, message: "Exam title is required." }, { status: 400 });
  }

  await connectDB();
  const { Exam } = await import("@/models/Exam");
  const { writeAudit } = await import("@/models/AuditLog");

  const exam = await Exam.create({
    examId: body.id || `EX-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 899)}`,
    title: body.title,
    course: body.course,
    date: body.date,
    time: body.time,
    mode: body.mode || "Online",
    durationMins: body.durationMins ?? 90,
    totalMarks: body.totalMarks ?? 100,
    fee: body.fee ?? 0,
    registrations: 0,
    status: "scheduled",
  });
  await writeAudit({ actor: user.name, role: user.role, action: "create", target: `Exam · ${exam.title}` });
  return NextResponse.json({ ok: true, exam }, { status: 201 });
}
