import type { Metadata } from "next";
import { AdminPageHeader } from "@/components/admin/page-title";
import { ReportsManager } from "@/components/admin/reports-manager";

export const metadata: Metadata = {
  title: "Reports",
  description: "Export platform reports.",
};

export default function AdminReportsPage() {
  return (
    <div className="space-y-6">
      <AdminPageHeader title="Reports" description="Generate and download reports across the platform." />
      <ReportsManager />
    </div>
  );
}
