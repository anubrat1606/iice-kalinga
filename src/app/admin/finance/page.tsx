import type { Metadata } from "next";
import { Download } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/page-title";
import { FinanceManager } from "@/components/admin/finance-manager";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Finance",
  description: "Revenue, collections and transactions.",
};

export default function AdminFinancePage() {
  return (
    <div className="space-y-6">
      <AdminPageHeader title="Finance" description="Track revenue, collections, refunds and outstanding payments.">
        <Button variant="secondary" size="default" className="h-10">
          <Download className="size-4" /> Export report
        </Button>
      </AdminPageHeader>
      <FinanceManager />
    </div>
  );
}
