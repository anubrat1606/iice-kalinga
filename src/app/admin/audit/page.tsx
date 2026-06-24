import type { Metadata } from "next";
import { AdminPageHeader } from "@/components/admin/page-title";
import { AuditLog } from "@/components/admin/audit-log";

export const metadata: Metadata = {
  title: "Audit Logs",
  description: "Track every administrative action.",
};

export default function AdminAuditPage() {
  return (
    <div className="space-y-6">
      <AdminPageHeader title="Audit Logs" description="A complete, tamper-evident trail of every action across the platform." />
      <AuditLog />
    </div>
  );
}
