"use client";

import { PortalShell } from "@/components/portal/portal-shell";
import type { PortalNotification } from "@/components/portal/portal-topbar";
import { facultyCommands, facultyNav, facultyUser } from "@/config/faculty-nav";

const notifications: PortalNotification[] = [
  { id: "f1", title: "Attendance due", desc: "DS Batch · 10:00 AM session", tone: "bg-warning", at: "20m" },
  { id: "f2", title: "New submission", desc: "Ananya P. · Assignment 4", tone: "bg-info", at: "1h" },
  { id: "f3", title: "Results published", desc: "Module 4 grades are live", tone: "bg-success", at: "Yesterday" },
];

export function FacultyShell({ children }: { children: React.ReactNode }) {
  return (
    <PortalShell
      nav={facultyNav}
      rootHref="/faculty"
      user={facultyUser}
      commands={facultyCommands}
      notifications={notifications}
    >
      {children}
    </PortalShell>
  );
}
