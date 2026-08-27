import type { Metadata } from "next";
import { AdminPageHeader } from "@/components/admin/page-title";
import { FinanceManager } from "@/components/admin/finance-manager";

export const metadata: Metadata = {
  title: "Finance",
  description: "Revenue, collections and transactions.",
};

export default function AdminFinancePage() {
  return (
    <div className="space-y-6">
      <AdminPageHeader title="Finance" description="Track revenue, collections, refunds and outstanding payments." />
      <FinanceManager />
    </div>
  );
}
