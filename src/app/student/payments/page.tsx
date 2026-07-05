import type { Metadata } from "next";
import { PageHeading } from "@/components/portal/page-header";
import { StudentPayments, type StudentPaymentsData } from "@/components/student/student-payments";
import type { PaymentItem } from "@/data/student";
import { getSessionStudent } from "@/lib/student/session";

export const metadata: Metadata = { title: "Payments" };

export default async function StudentPaymentsPage() {
  const me = await getSessionStudent();

  let real: StudentPaymentsData | undefined;
  if (me) {
    const items: PaymentItem[] = me.payments
      .filter((p) => p.type === "payment" && p.status === "success")
      .map((p) => ({
        id: p.paymentId,
        label: "Course fee payment",
        amount: p.amount,
        status: "paid",
        date: p.date || "—",
        receiptNo: p.paymentId,
        method: p.method || null,
      }));
    const balance = me.feesTotal - me.feesPaid;
    const pendingInstallments = me.installments.filter((i) => i.status !== "paid");
    if (pendingInstallments.length) {
      // Show the scheduled installments still due (paid ones already appear as receipts above).
      for (const i of pendingInstallments) {
        items.push({ id: i.id, label: i.label, amount: i.amount, status: "due", date: i.dueDate || "—", receiptNo: null, method: null });
      }
    } else if (balance > 0) {
      items.push({ id: "balance", label: "Outstanding balance", amount: balance, status: "due", date: "—", receiptNo: null, method: null });
    }
    real = {
      course: me.course,
      studentName: me.name,
      roll: me.studentId,
      feesTotal: me.feesTotal,
      feesPaid: me.feesPaid,
      items,
    };
  }

  return (
    <div className="space-y-6">
      <PageHeading title="Payments" description="Your fee plan, installments and receipts." />
      <StudentPayments real={real} />
    </div>
  );
}
