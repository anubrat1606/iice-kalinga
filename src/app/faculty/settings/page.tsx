import type { Metadata } from "next";
import { PageHeading } from "@/components/portal/page-header";
import { FacultySettings } from "@/components/faculty/faculty-settings";
import { getSessionFaculty } from "@/lib/faculty/session";

export const metadata: Metadata = { title: "Settings" };

export default async function FacultySettingsPage() {
  const me = await getSessionFaculty();
  const profile = me
    ? { name: me.name, email: me.email, phone: me.phone, designation: [me.designation, me.department].filter(Boolean).join(" · ") }
    : undefined;
  return (
    <div className="space-y-6">
      <PageHeading title="Settings" description="Manage your profile, security and preferences." />
      <FacultySettings profile={profile} />
    </div>
  );
}
