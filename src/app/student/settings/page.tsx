import type { Metadata } from "next";
import { PageHeading } from "@/components/portal/page-header";
import { StudentSettings } from "@/components/student/student-settings";

export const metadata: Metadata = { title: "Settings" };

export default function StudentSettingsPage() {
  return (
    <div className="space-y-6">
      <PageHeading title="Settings" description="Manage your profile, security and preferences." />
      <StudentSettings />
    </div>
  );
}
