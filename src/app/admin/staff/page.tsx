import type { Metadata } from "next";
import { Lock } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/page-title";
import { StaffManager } from "@/components/admin/staff-manager";
import { getSession } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Staff & Access",
  description: "Manage staff portal accounts and roles.",
};

const MGMT_ROLES = ["super_admin", "admin"];

export default async function AdminStaffPage() {
  const session = await getSession();
  const allowed = !!session && MGMT_ROLES.includes(session.role);

  return (
    <div className="space-y-6">
      <AdminPageHeader title="Staff & Access" description="Create portal logins, assign roles, and manage who can sign in." />
      {allowed ? (
        <StaffManager />
      ) : (
        <div className="card-surface flex flex-col items-center gap-3 p-12 text-center">
          <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
            <Lock className="size-6" />
          </span>
          <h2 className="font-display text-lg font-semibold tracking-tight">Restricted area</h2>
          <p className="max-w-sm text-sm text-muted-foreground">
            Only administrators can manage staff accounts and roles. Contact a super admin if you need access.
          </p>
        </div>
      )}
    </div>
  );
}
