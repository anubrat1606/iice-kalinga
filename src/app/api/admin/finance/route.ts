import { NextResponse } from "next/server";
import { guard } from "@/lib/auth/guard";
import { ADMIN_ROLES } from "@/lib/auth/rbac";
import { isDbConfigured, connectDB } from "@/lib/db/mongoose";
import { financeSummary, outstandingPayments, transactions as seedTxns } from "@/data/admin-finance";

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
