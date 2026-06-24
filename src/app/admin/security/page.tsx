import type { Metadata } from "next";
import { AdminPageHeader } from "@/components/admin/page-title";
import { SecurityManager } from "@/components/admin/security-manager";

export const metadata: Metadata = {
  title: "Security",
  description: "Account security settings.",
};

export default function AdminSecurityPage() {
  return (
    <div className="space-y-6">
      <AdminPageHeader title="Security" description="Protect your account with two-factor authentication and manage sessions." />
      <SecurityManager />
    </div>
  );
}
