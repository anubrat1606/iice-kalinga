import type { Metadata } from "next";
import { PageHeading } from "@/components/portal/page-header";
import { StudentSettings, type StudentSettingsProfile } from "@/components/student/student-settings";
import { getSessionStudent } from "@/lib/student/session";

export const metadata: Metadata = { title: "Settings" };

export default async function StudentSettingsPage() {
  const me = await getSessionStudent();
  const profile: StudentSettingsProfile | undefined = me
    ? { name: me.name, email: me.email, phone: me.phone, roll: me.studentId }
    : undefined;

  return (
    <div className="space-y-6">
      <PageHeading title="Settings" description="Manage your profile, security and preferences." />
      <StudentSettings profile={profile} />
    </div>
  );
}
