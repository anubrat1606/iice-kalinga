import { NextResponse } from "next/server";
import { guard } from "@/lib/auth/guard";
import { ADMIN_ROLES } from "@/lib/auth/rbac";
import { isDbConfigured, connectDB } from "@/lib/db/mongoose";

export const runtime = "nodejs";

const STATUSES = ["scheduled", "ongoing", "completed", "published"];
const EDITABLE = ["title", "course", "date", "time", "mode", "durationMins", "totalMarks", "fee"] as const;

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { user, response } = await guard(ADMIN_ROLES);
  if (response) return response;
  if (!isDbConfigured()) {
    return NextResponse.json({ ok: false, message: "Connect MONGODB_URL to update exams." }, { status: 503 });
  }

  const { id } = await params;
  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ ok: false, message: "Invalid request." }, { status: 400 });

  await connectDB();
  const { Exam } = await import("@/models/Exam");
  const { writeAudit } = await import("@/models/AuditLog");

  const exam = await Exam.findOne({ examId: id });
  if (!exam) return NextResponse.json({ ok: false, message: "Exam not found." }, { status: 404 });

  if (body.action === "publish") {
    exam.status = "published";
    await exam.save();
    await writeAudit({ actor: user.name, role: user.role, action: "publish", target: `Results · ${exam.title}`, field: "Visibility", before: "Draft", after: "Published" });
  } else if (body.action === "status") {
    if (!STATUSES.includes(body.value)) {
      return NextResponse.json({ ok: false, message: "Invalid status." }, { status: 400 });
    }
    exam.status = body.value;
    await exam.save();
    await writeAudit({ actor: user.name, role: user.role, action: "update", target: `Exam · ${exam.title}`, field: "Status", after: body.value });
  } else {
    for (const k of EDITABLE) if (k in body) (exam as any)[k] = body[k];
    await exam.save();
    await writeAudit({ actor: user.name, role: user.role, action: "update", target: `Exam · ${exam.title}` });
  }

  return NextResponse.json({ ok: true, exam });
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { user, response } = await guard(ADMIN_ROLES);
  if (response) return response;
  if (!isDbConfigured()) {
    return NextResponse.json({ ok: false, message: "Connect MONGODB_URL to delete exams." }, { status: 503 });
  }

  const { id } = await params;
  await connectDB();
  const { Exam } = await import("@/models/Exam");
  const { writeAudit } = await import("@/models/AuditLog");

  const exam = await Exam.findOneAndDelete({ examId: id });
  if (!exam) return NextResponse.json({ ok: false, message: "Exam not found." }, { status: 404 });
  await writeAudit({ actor: user.name, role: user.role, action: "delete", target: `Exam · ${exam.title}` });

  return NextResponse.json({ ok: true });
}
