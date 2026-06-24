import type { Metadata } from "next";
import { PageHeading } from "@/components/portal/page-header";
import { StudentPayments } from "@/components/student/student-payments";

export const metadata: Metadata = { title: "Payments" };

export default function StudentPaymentsPage() {
  return (
    <div className="space-y-6">
      <PageHeading title="Payments" description="Your fee plan, installments and receipts." />
      <StudentPayments />
    </div>
  );
}
