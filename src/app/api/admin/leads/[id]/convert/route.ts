import { NextResponse } from "next/server";
import { guard } from "@/lib/auth/guard";
import { ADMIN_ROLES } from "@/lib/auth/rbac";
import { isDbConfigured, connectDB } from "@/lib/db/mongoose";

export const runtime = "nodejs";

/** Convert an approved lead into an enrolled student with portal login. */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { user, response } = await guard(ADMIN_ROLES);
  if (response) return response;
  if (!isDbConfigured()) {
    return NextResponse.json({ ok: false, message: "Connect MONGODB_URL to enroll students." }, { status: 503 });
  }

  const { id } = await params;
  const body = await req.json().catch(() => null);
  const course = String(body?.course || "").trim();
  const batch = String(body?.batch || "").trim();
  const feesTotal = Number(body?.feesTotal) || 0;
  const feesPaid = Number(body?.feesPaid) || 0;

  if (!course) return NextResponse.json({ ok: false, message: "Course is required." }, { status: 400 });

  await connectDB();
  const { Lead } = await import("@/models/Lead");
  const { writeAudit } = await import("@/models/AuditLog");
  const { enrollStudent, sendCredentials } = await import("@/lib/enroll");

  const lead = (await Lead.findOne({ leadId: id })) || (await Lead.findById(id).catch(() => null));
  if (!lead) return NextResponse.json({ ok: false, message: "Lead not found." }, { status: 404 });

  const enrolled = await enrollStudent({
    name: lead.name,
    email: lead.email,
    phone: lead.phone,
    city: lead.city,
    course,
    batch,
    feesTotal,
    feesPaid,
  });
  if (!enrolled.ok || !enrolled.studentId || !enrolled.rawPassword) {
    return NextResponse.json({ ok: false, message: enrolled.message || "Could not enrol student." }, { status: 409 });
  }
  const studentId = enrolled.studentId;
  const rawPassword = enrolled.rawPassword;

  // Update lead status to enrolled. If this fails, roll back the just-created
  // student/user so a broken request never leaves an orphaned account behind.
  try {
    lead.status = "enrolled";
    lead.events.unshift({
      type: "status",
      text: `Enrolled as student ${studentId} · Login credentials dispatched`,
      by: user.name,
    });
    await lead.save();
  } catch (e) {
    const { Student } = await import("@/models/Student");
    const { User } = await import("@/models/User");
    await Student.deleteOne({ studentId }).catch(() => null);
    await User.deleteOne({ email: lead.email.toLowerCase() }).catch(() => null);
    return NextResponse.json({ ok: false, message: "Could not finalize enrolment. Please try again." }, { status: 500 });
  }

  // Send credentials via SMS + email (non-fatal — admin still sees them on screen)
  await sendCredentials({
    name: lead.name,
    email: lead.email,
    phone: lead.phone,
    course,
    studentId,
    rawPassword,
  }).catch(() => null);

  await writeAudit({
    actor: user.name,
    role: user.role,
    action: "create",
    target: `Enrolled · ${lead.name} as ${studentId} (${course})`,
  });

  return NextResponse.json({
    ok: true,
    studentId,
    email: lead.email,
    password: rawPassword,
    message: `${lead.name} enrolled as ${studentId}. Credentials sent.`,
  }, { status: 201 });
}
