"use client";

import { PortalShell } from "@/components/portal/portal-shell";
import type { PortalNotification } from "@/components/portal/portal-topbar";
import { studentCommands, studentNav, studentUser } from "@/config/student-nav";

const notifications: PortalNotification[] = [
  { id: "s1", title: "New notes uploaded", desc: "Full-Stack · Module 6 resources", tone: "bg-info", at: "12m" },
  { id: "s2", title: "Exam reminder", desc: "Module 6 assessment in 3 days", tone: "bg-warning", at: "2h" },
  { id: "s3", title: "Payment receipt", desc: "Installment 2 · ₹21,000", tone: "bg-success", at: "1d" },
];

export function StudentShell({ children }: { children: React.ReactNode }) {
  return (
    <PortalShell
      nav={studentNav}
      rootHref="/student/dashboard"
      user={studentUser}
      commands={studentCommands}
      notifications={notifications}
    >
      {children}
    </PortalShell>
  );
}
