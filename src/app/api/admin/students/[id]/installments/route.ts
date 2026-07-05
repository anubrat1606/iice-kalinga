import { NextResponse } from "next/server";
import { guard } from "@/lib/auth/guard";
import { ADMIN_ROLES } from "@/lib/auth/rbac";
import { isDbConfigured, connectDB } from "@/lib/db/mongoose";
import { generateTxnId } from "@/lib/finance";

export const runtime = "nodejs";

function addDays(start: Date, days: number): string {
  const d = new Date(start);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

async function loadStudent(id: string) {
  const { Student } = await import("@/models/Student");
  // `id` is the human studentId (STU-xxxx); fall back to _id.
  return (await Student.findOne({ studentId: id })) || (await Student.findById(id).catch(() => null));
}

/** Create / replace an installment plan: split the outstanding into N due dates. */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { user, response } = await guard(ADMIN_ROLES);
  if (response) return response;
  if (!isDbConfigured()) {
    return NextResponse.json({ ok: false, message: "Connect MONGODB_URL to manage installments." }, { status: 503 });
  }

  const { id } = await params;
  const body = await req.json().catch(() => null);
  const count = Math.max(2, Math.min(12, Number(body?.count) || 3));
  const intervalDays = Math.max(7, Math.min(180, Number(body?.intervalDays) || 30));
  const startDate = body?.startDate ? new Date(body.startDate) : new Date();
  if (isNaN(startDate.getTime())) {
    return NextResponse.json({ ok: false, message: "Invalid start date." }, { status: 400 });
  }

  await connectDB();
  const student = await loadStudent(id);
  if (!student) return NextResponse.json({ ok: false, message: "Student not found." }, { status: 404 });

  const outstanding = Math.max(0, (student.feesTotal || 0) - (student.feesPaid || 0));
  if (outstanding <= 0) {
    return NextResponse.json({ ok: false, message: "No outstanding balance to schedule." }, { status: 400 });
  }

  // Even split; remainder folded into the final installment so the sum is exact.
  const base = Math.floor(outstanding / count);
  const installments = Array.from({ length: count }, (_, i) => ({
    id: `INST-${Date.now().toString(36)}-${i + 1}`,
    label: `Installment ${i + 1} of ${count}`,
    amount: i === count - 1 ? outstanding - base * (count - 1) : base,
    dueDate: addDays(startDate, i * intervalDays),
    status: "pending" as const,
  }));

  student.installments = installments;
  await student.save();

  const { writeAudit } = await import("@/models/AuditLog");
  await writeAudit({ actor: user.name, role: user.role, action: "update", target: `Installment plan · ${student.name} · ${count}×` });
  return NextResponse.json({ ok: true, installments });
}

/** Mark an installment paid: records a payment, bumps feesPaid, emails the receipt. */
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { user, response } = await guard(ADMIN_ROLES);
  if (response) return response;
  if (!isDbConfigured()) {
    return NextResponse.json({ ok: false, message: "Connect MONGODB_URL to record payments." }, { status: 503 });
  }

  const { id } = await params;
  const body = await req.json().catch(() => null);
  const installmentId = String(body?.installmentId || "");
  const method = String(body?.method || "Cash");
  if (!installmentId) return NextResponse.json({ ok: false, message: "installmentId is required." }, { status: 400 });

  await connectDB();
  const student = await loadStudent(id);
  if (!student) return NextResponse.json({ ok: false, message: "Student not found." }, { status: 404 });

  const inst = (student.installments || []).find((x: any) => x.id === installmentId);
  if (!inst) return NextResponse.json({ ok: false, message: "Installment not found." }, { status: 404 });
  if (inst.status === "paid") return NextResponse.json({ ok: false, message: "Already paid." }, { status: 409 });

  const today = new Date().toISOString().slice(0, 10);
  const paymentId = generateTxnId();

  const { Payment } = await import("@/models/Payment");
  await Payment.create({
    paymentId,
    student: student._id,
    studentName: student.name,
    course: student.course,
    amount: inst.amount,
    type: "payment",
    method,
    status: "success",
    date: today,
    note: inst.label,
  });

  inst.status = "paid";
  inst.paidDate = today;
  inst.paymentId = paymentId;
  student.feesPaid = (student.feesPaid || 0) + inst.amount;
  await student.save();

  // Receipt to the student — PDF email + SMS (non-fatal).
  try {
    const { generateReceiptBuffer } = await import("@/lib/receipt-pdf");
    const { sendEmail, sendSMS } = await import("@/lib/notifications");
    const { formatINR } = await import("@/lib/utils");
    if (student.email || student.phone) {
      const pdf = await generateReceiptBuffer({
        receiptNo: paymentId,
        studentName: student.name,
        roll: student.studentId,
        course: student.course || "—",
        particulars: inst.label,
        amount: inst.amount,
        date: today,
        method,
        status: "PAID",
      });
      await Promise.allSettled([
        student.email
          ? sendEmail(
              student.email,
              `Payment Receipt ${paymentId} — IICE Kalinga`,
              `<p>Dear ${student.name},</p><p>We have received your installment payment of <strong>${formatINR(inst.amount)}</strong> (${inst.label}) for <strong>${student.course || "your course"}</strong>. Your receipt is attached.</p><p>— IICE Kalinga · Bhilai, Chhattisgarh 490006</p>`,
              [{ filename: `${paymentId}.pdf`, content: pdf, contentType: "application/pdf" }],
            )
          : Promise.resolve(),
        student.phone
          ? sendSMS(student.phone, `IICE Kalinga: ${inst.label} of ${formatINR(inst.amount)} received. Receipt No ${paymentId}. Thank you!`)
          : Promise.resolve(),
      ]);
    }
  } catch {
    // non-fatal
  }

  const { writeAudit } = await import("@/models/AuditLog");
  await writeAudit({ actor: user.name, role: user.role, action: "payment", target: `${inst.label} · ${student.name} · ₹${inst.amount}` });
  return NextResponse.json({ ok: true, paymentId, feesPaid: student.feesPaid, installments: student.installments });
}

/** Clear the installment plan (does not touch recorded payments). */
export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { user, response } = await guard(ADMIN_ROLES);
  if (response) return response;
  if (!isDbConfigured()) {
    return NextResponse.json({ ok: false, message: "Database not configured." }, { status: 503 });
  }
  const { id } = await params;
  await connectDB();
  const student = await loadStudent(id);
  if (!student) return NextResponse.json({ ok: false, message: "Student not found." }, { status: 404 });
  student.installments = [];
  await student.save();
  const { writeAudit } = await import("@/models/AuditLog");
  await writeAudit({ actor: user.name, role: user.role, action: "update", target: `Cleared installment plan · ${student.name}` });
  return NextResponse.json({ ok: true, installments: [] });
}
