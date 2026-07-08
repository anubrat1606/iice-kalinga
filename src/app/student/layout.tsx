import type { Metadata } from "next";
import { StudentShell } from "@/components/student/student-shell";
import { requireActiveSession } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: { default: "Student", template: "%s · IICE Kalinga" },
  robots: { index: false, follow: false },
};

export default async function StudentLayout({ children }: { children: React.ReactNode }) {
  await requireActiveSession(); // redirects if the session was superseded on another device
  return <StudentShell>{children}</StudentShell>;
}
