"use client";

import { PortalShell } from "@/components/portal/portal-shell";
import type { PortalNotification } from "@/components/portal/portal-topbar";
import { studentCommands, studentNav, studentUser } from "@/config/student-nav";
import type { PortalUser } from "@/config/portal-nav";

const notifications: PortalNotification[] = [
  { id: "s1", title: "New notes uploaded", desc: "Check your course library", tone: "bg-info", at: "12m" },
  { id: "s2", title: "Exam reminder", desc: "See Examinations for your schedule", tone: "bg-warning", at: "2h" },
  { id: "s3", title: "Payment receipt", desc: "See Payments for your latest receipt", tone: "bg-success", at: "1d" },
];

export function StudentShell({ children, user }: { children: React.ReactNode; user?: PortalUser }) {
  return (
    <PortalShell
      nav={studentNav}
      rootHref="/student/dashboard"
      user={user ?? studentUser}
      commands={studentCommands}
      notifications={notifications}
    >
      {children}
    </PortalShell>
  );
}
