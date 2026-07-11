"use client";

import { PortalShell } from "@/components/portal/portal-shell";
import type { PortalNotification } from "@/components/portal/portal-topbar";
import { facultyCommands, facultyNav, facultyUser } from "@/config/faculty-nav";
import type { PortalUser } from "@/config/portal-nav";

const notifications: PortalNotification[] = [
  { id: "f1", title: "Attendance due", desc: "Check My Classes for today's session", tone: "bg-warning", at: "20m" },
  { id: "f2", title: "New submission", desc: "See Assignments for the latest", tone: "bg-info", at: "1h" },
  { id: "f3", title: "Results published", desc: "Check Students for grades", tone: "bg-success", at: "Yesterday" },
];

export function FacultyShell({ children, user }: { children: React.ReactNode; user?: PortalUser }) {
  return (
    <PortalShell
      nav={facultyNav}
      rootHref="/faculty"
      user={user ?? facultyUser}
      commands={facultyCommands}
      notifications={notifications}
    >
      {children}
    </PortalShell>
  );
}
