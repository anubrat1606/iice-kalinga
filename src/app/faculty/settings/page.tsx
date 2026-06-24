import type { Metadata } from "next";
import { PageHeading } from "@/components/portal/page-header";
import { FacultySettings } from "@/components/faculty/faculty-settings";

export const metadata: Metadata = { title: "Settings" };

export default function FacultySettingsPage() {
  return (
    <div className="space-y-6">
      <PageHeading title="Settings" description="Manage your profile, security and preferences." />
      <FacultySettings />
    </div>
  );
}
