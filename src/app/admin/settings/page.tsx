import type { Metadata } from "next";
import { AdminPageHeader } from "@/components/admin/page-title";
import { SettingsManager } from "@/components/admin/settings-manager";

export const metadata: Metadata = {
  title: "Settings",
  description: "Platform settings.",
};

export default function AdminSettingsPage() {
  return (
    <div className="space-y-6">
      <AdminPageHeader title="Settings" description="Manage your institute profile, campuses, and notification preferences." />
      <SettingsManager />
    </div>
  );
}
