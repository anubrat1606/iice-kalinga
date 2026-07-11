import type { Metadata } from "next";
import { StudentShell } from "@/components/student/student-shell";
import { requireActiveSession } from "@/lib/auth/session";
import { getSessionStudent } from "@/lib/student/session";
import { initials } from "@/lib/utils";

export const metadata: Metadata = {
  title: { default: "Student", template: "%s · IICE Kalinga" },
  robots: { index: false, follow: false },
};

export default async function StudentLayout({ children }: { children: React.ReactNode }) {
  const session = await requireActiveSession(); // redirects if the session was superseded on another device
  const me = await getSessionStudent();
  const user = me
    ? { name: me.name, role: "Student", initials: initials(me.name), email: me.email }
    : { name: session.name, role: "Student", initials: initials(session.name), email: session.email };
  return <StudentShell user={user}>{children}</StudentShell>;
}
