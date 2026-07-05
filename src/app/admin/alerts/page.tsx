import type { Metadata } from "next";
import { AdminPageHeader } from "@/components/admin/page-title";
import { AlertsManager } from "@/components/admin/alerts-manager";

export const metadata: Metadata = {
  title: "Alerts",
  description: "Send low-attendance and pending-fee reminders to students.",
};

export default function AdminAlertsPage() {
  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Alerts & Reminders"
        description="Nudge students about low attendance and pending fees — over SMS and email, individually or in bulk."
      />
      <AlertsManager />
    </div>
  );
}
