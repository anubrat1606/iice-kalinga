import { NextResponse } from "next/server";
import { guard } from "@/lib/auth/guard";
import { ADMIN_ROLES } from "@/lib/auth/rbac";
import { isDbConfigured, connectDB } from "@/lib/db/mongoose";
import { feesDelta, feesTotalDelta } from "@/lib/finance";

export const runtime = "nodejs";

const EDITABLE = ["amount", "type", "method", "status", "date", "note"] as const;

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { user, response } = await guard(ADMIN_ROLES);
  if (response) return response;
  if (!isDbConfigured()) {
    return NextResponse.json({ ok: false, message: "Connect MONGODB_URL to edit transactions." }, { status: 503 });
  }

  const { id } = await params;
  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ ok: false, message: "Invalid request." }, { status: 400 });

  await connectDB();
  const { Payment } = await import("@/models/Payment");
  const { Student } = await import("@/models/Student");
  const { writeAudit } = await import("@/models/AuditLog");

  const txn = await Payment.findOne({ paymentId: id });
  if (!txn) return NextResponse.json({ ok: false, message: "Transaction not found." }, { status: 404 });

  const oldDelta = feesDelta(txn.type, txn.status, txn.amount);
  const oldTotalDelta = feesTotalDelta(txn.type, txn.amount);
  for (const k of EDITABLE) if (k in body) (txn as Record<string, unknown>)[k] = k === "amount" ? Number(body[k]) : body[k];
  await txn.save();

  const paidInc = feesDelta(txn.type, txn.status, txn.amount) - oldDelta;
  const totalInc = feesTotalDelta(txn.type, txn.amount) - oldTotalDelta;
  if (txn.student && (paidInc !== 0 || totalInc !== 0)) {
    await Student.updateOne({ _id: txn.student }, { $inc: { feesPaid: paidInc, feesTotal: totalInc } });
  }

  await writeAudit({ actor: user.name, role: user.role, action: "update", target: `Transaction · ${txn.paymentId}` });
  return NextResponse.json({ ok: true, payment: txn });
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { user, response } = await guard(ADMIN_ROLES);
  if (response) return response;
  if (!isDbConfigured()) {
    return NextResponse.json({ ok: false, message: "Connect MONGODB_URL to delete transactions." }, { status: 503 });
  }

  const { id } = await params;
  await connectDB();
  const { Payment } = await import("@/models/Payment");
  const { Student } = await import("@/models/Student");
  const { writeAudit } = await import("@/models/AuditLog");

  const txn = await Payment.findOne({ paymentId: id });
  if (!txn) return NextResponse.json({ ok: false, message: "Transaction not found." }, { status: 404 });

  const delta = feesDelta(txn.type, txn.status, txn.amount);
  const totalDelta = feesTotalDelta(txn.type, txn.amount);
  if (txn.student && (delta || totalDelta)) {
    await Student.updateOne({ _id: txn.student }, { $inc: { feesPaid: -delta, feesTotal: -totalDelta } });
  }
  await Payment.deleteOne({ _id: txn._id });

  await writeAudit({ actor: user.name, role: user.role, action: "delete", target: `Transaction · ${txn.paymentId}` });
  return NextResponse.json({ ok: true });
}
