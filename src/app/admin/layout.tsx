import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/admin-shell";
import { requireActiveSession } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · IICE Kalinga Admin" },
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireActiveSession(); // redirects if the session was superseded on another device
  return <AdminShell>{children}</AdminShell>;
}
