import { NextResponse } from "next/server";
import { guard } from "@/lib/auth/guard";
import { ADMIN_ROLES } from "@/lib/auth/rbac";
import { isDbConfigured, connectDB } from "@/lib/db/mongoose";
import { financeSummary, outstandingPayments, transactions as seedTxns } from "@/data/admin-finance";
import { feesDelta, feesTotalDelta, generateTxnId } from "@/lib/finance";

export const runtime = "nodejs";

export async function GET() {
  const { response } = await guard(ADMIN_ROLES);
  if (response) return response;

  if (isDbConfigured()) {
    await connectDB();
    const { Payment } = await import("@/models/Payment");
    const { Student } = await import("@/models/Student");

    const [txns, students] = await Promise.all([
      Payment.find().sort({ createdAt: -1 }).limit(500).lean(),
      Student.find().lean(),
    ]);

    const collected = txns
      .filter((t: any) => t.type === "payment" && t.status === "success")
      .reduce((s: number, t: any) => s + (t.amount || 0), 0);
    const refunds = txns.filter((t: any) => t.type === "refund").reduce((s: number, t: any) => s + (t.amount || 0), 0);
    const revenue = students.reduce((s: number, st: any) => s + (st.feesTotal || 0), 0) || collected;
    const outstandingTotal = students.reduce((s: number, st: any) => s + Math.max(0, (st.feesTotal || 0) - (st.feesPaid || 0)), 0);
    const outstanding = students
      .filter((st: any) => (st.feesPaid || 0) < (st.feesTotal || 0))
      .map((st: any) => ({ student: st.name, course: st.course, due: (st.feesTotal || 0) - (st.feesPaid || 0), dueDate: "—" }));

    return NextResponse.json({
      ok: true,
      source: "db",
      summary: { revenue, collected, outstanding: outstandingTotal, refunds },
      transactions: txns,
      outstanding,
    });
  }

  return NextResponse.json({
    ok: true,
    source: "seed",
    summary: financeSummary,
    transactions: seedTxns,
    outstanding: outstandingPayments,
  });
}

/** Record a transaction (e.g. an offline/manual payment) and update the student's balance. */
export async function POST(req: Request) {
  const { user, response } = await guard(ADMIN_ROLES);
  if (response) return response;
  if (!isDbConfigured()) {
    return NextResponse.json({ ok: false, message: "Connect MONGODB_URL to record transactions." }, { status: 503 });
  }

  const body = await req.json().catch(() => null);
  const amount = Number(body?.amount);
  if (!body || !Number.isFinite(amount) || amount <= 0) {
    return NextResponse.json({ ok: false, message: "Enter a valid amount." }, { status: 400 });
  }

  const type = String(body.type || "payment");
  const status = String(body.status || "success");
  const method = String(body.method || "Cash");
  const date = String(body.date || new Date().toISOString().slice(0, 10));

  await connectDB();
  const { Payment } = await import("@/models/Payment");
  const { Student } = await import("@/models/Student");
  const { writeAudit } = await import("@/models/AuditLog");

  let studentRef: unknown = null;
  let studentName = String(body.studentName || "");
  let course = String(body.course || "");
  if (body.studentId) {
    const s = await Student.findOne({ studentId: body.studentId });
    if (s) {
      studentRef = s._id;
      studentName = s.name;
      course = s.course || course;
    }
  }

  const payment = await Payment.create({
    paymentId: generateTxnId(),
    student: studentRef,
    studentName,
    course,
    amount,
    type,
    method,
    status,
    date,
    note: body.note,
  });

  const delta = feesDelta(type, status, amount);
  const totalDelta = feesTotalDelta(type, amount);
  if (studentRef && (delta || totalDelta)) {
    await Student.updateOne({ _id: studentRef }, { $inc: { feesPaid: delta, feesTotal: totalDelta } });
  }

  await writeAudit({ actor: user.name, role: user.role, action: "create", target: `Transaction · ${studentName || "—"} · ₹${amount}` });
  return NextResponse.json({ ok: true, payment }, { status: 201 });
}
