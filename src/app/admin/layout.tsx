import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/admin-shell";
import { requireActiveSession } from "@/lib/auth/session";
import { initials } from "@/lib/utils";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · IICE Kalinga Admin" },
  robots: { index: false, follow: false },
};

const ROLE_LABEL: Record<string, string> = {
  super_admin: "Super Admin",
  admin: "Admin",
  counselor: "Counselor",
  finance: "Finance",
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await requireActiveSession(); // redirects if the session was superseded on another device
  const user = {
    name: session.name,
    email: session.email,
    role: ROLE_LABEL[session.role] ?? "Admin",
    initials: initials(session.name),
  };
  return <AdminShell user={user}>{children}</AdminShell>;
}
