import type { Metadata } from "next";
import { FacultyShell } from "@/components/faculty/faculty-shell";
import { requireActiveSession } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: { default: "Faculty", template: "%s · IICE Kalinga Faculty" },
  robots: { index: false, follow: false },
};

export default async function FacultyLayout({ children }: { children: React.ReactNode }) {
  await requireActiveSession(); // redirects if the session was superseded on another device
  return <FacultyShell>{children}</FacultyShell>;
}
