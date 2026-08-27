import { NextResponse } from "next/server";
import { guard } from "@/lib/auth/guard";
import { ADMIN_ROLES } from "@/lib/auth/rbac";
import { isDbConfigured, connectDB } from "@/lib/db/mongoose";
import { generateTxnId } from "@/lib/finance";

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

  // ── Suspend / restore ──
  if (body.action === "status") {
    const before = student.status;
    student.status = body.value === "suspended" ? "suspended" : "active";
    await student.save();
    await writeAudit({ actor: user.name, role: user.role, action: body.value === "suspended" ? "suspend" : "update", target: `Student · ${student.name}`, field: "Status", before, after: student.status });
    return NextResponse.json({ ok: true, student });
  }

  // ── Credential override: manage the student's login (email + password) ──
  if (body.action === "credentials") {
    const { User } = await import("@/models/User");
    const { hashPassword } = await import("@/lib/auth/password");

    const newEmail = String(body.email || student.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    if (body.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail)) {
      return NextResponse.json({ ok: false, message: "Enter a valid login email." }, { status: 400 });
    }
    if (password && password.length < 8) {
      return NextResponse.json({ ok: false, message: "Password must be at least 8 characters." }, { status: 400 });
    }

    let userDoc = student.user ? await User.findById(student.user) : null;
    if (!userDoc) userDoc = await User.findOne({ email: student.email });

    try {
      if (!userDoc) {
        if (password.length < 8) {
          return NextResponse.json({ ok: false, message: "Set a password (8+ characters) to create this student's login." }, { status: 400 });
        }
        userDoc = await User.create({ name: student.name, email: newEmail, role: "student", passwordHash: await hashPassword(password), emailVerified: true });
      } else {
        if (body.email) userDoc.email = newEmail;
        if (password) {
          userDoc.passwordHash = await hashPassword(password);
          // Force re-login on the student's devices after an admin password reset.
          userDoc.sessionId = (await import("crypto")).randomUUID();
        }
        await userDoc.save();
      }
    } catch (e: unknown) {
      const dup = (e as { code?: number }).code === 11000;
      return NextResponse.json({ ok: false, message: dup ? "That email is already used by another account." : "Couldn't update the login." }, { status: 400 });
    }

    student.user = userDoc._id;
    if (body.email) student.email = newEmail;
    await student.save();
    await writeAudit({ actor: user.name, role: user.role, action: "update", target: `Login credentials · ${student.name}`, field: body.password ? "Email + password" : "Email" });
    return NextResponse.json({ ok: true, email: newEmail, hasLogin: true });
  }

  // ── Edit profile fields ──
  const prevFeesPaid = student.feesPaid || 0;
  for (const k of EDITABLE) if (k in body) (student as Record<string, unknown>)[k] = body[k];
  await student.save();

  // A direct "Fees paid" edit changes real money owed/collected — record it on the
  // finance ledger too, exactly like a manual payment/refund would, so Finance and
  // Reports never silently drift from what this form just changed.
  const feesPaidDelta = (student.feesPaid || 0) - prevFeesPaid;
  if ("feesPaid" in body && feesPaidDelta !== 0) {
    const { Payment } = await import("@/models/Payment");
    await Payment.create({
      paymentId: generateTxnId(),
      student: student._id,
      studentName: student.name,
      course: student.course,
      amount: Math.abs(feesPaidDelta),
      type: feesPaidDelta > 0 ? "payment" : "refund",
      method: "Adjustment",
      status: "success",
      date: new Date().toISOString().slice(0, 10),
      note: "Fees paid adjusted via student edit",
    });
  }

  await writeAudit({ actor: user.name, role: user.role, action: "update", target: `Student · ${student.name}` });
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
