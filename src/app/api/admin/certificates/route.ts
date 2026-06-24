import { NextResponse } from "next/server";
import { guard } from "@/lib/auth/guard";
import { ADMIN_ROLES } from "@/lib/auth/rbac";
import { isDbConfigured, connectDB } from "@/lib/db/mongoose";
import { certificates as seed } from "@/data/certificates";

export const runtime = "nodejs";

export async function GET() {
  const { response } = await guard(ADMIN_ROLES);
  if (response) return response;

  if (isDbConfigured()) {
    await connectDB();
    const { Certificate } = await import("@/models/Certificate");
    const docs = await Certificate.find().sort({ createdAt: -1 }).limit(500).lean();
    return NextResponse.json({ ok: true, source: "db", certificates: docs });
  }
  return NextResponse.json({ ok: true, source: "seed", certificates: seed });
}

export async function POST(req: Request) {
  const { user, response } = await guard(ADMIN_ROLES);
  if (response) return response;
  if (!isDbConfigured()) {
    return NextResponse.json({ ok: false, message: "Connect MONGODB_URL to issue certificates." }, { status: 503 });
  }

  const body = await req.json().catch(() => null);
  if (!body?.studentName || !body?.course || !body?.number) {
    return NextResponse.json({ ok: false, message: "Student, course and number are required." }, { status: 400 });
  }

  await connectDB();
  const { Certificate } = await import("@/models/Certificate");
  const { writeAudit } = await import("@/models/AuditLog");

  const cert = await Certificate.create({
    number: body.number,
    studentName: body.studentName,
    course: body.course,
    completionDate: body.completionDate ? new Date(body.completionDate) : new Date(),
    grade: body.grade || "A",
    status: "valid",
  });
  await writeAudit({ actor: user.name, role: user.role, action: "create", target: `Certificate · ${cert.number}` });
  return NextResponse.json({ ok: true, certificate: cert }, { status: 201 });
}
