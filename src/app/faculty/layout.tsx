import type { Metadata } from "next";
import { FacultyShell } from "@/components/faculty/faculty-shell";
import { requireActiveSession } from "@/lib/auth/session";
import { initials } from "@/lib/utils";

export const metadata: Metadata = {
  title: { default: "Faculty", template: "%s · IICE Kalinga Faculty" },
  robots: { index: false, follow: false },
};

export default async function FacultyLayout({ children }: { children: React.ReactNode }) {
  const session = await requireActiveSession(); // redirects if the session was superseded on another device
  const user = { name: session.name, role: "Faculty", initials: initials(session.name), email: session.email };
  return <FacultyShell user={user}>{children}</FacultyShell>;
}
