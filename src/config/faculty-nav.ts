import {
  CalendarCheck,
  ClipboardList,
  FileUp,
  GraduationCap,
  Home,
  LayoutDashboard,
  Settings,
  Users,
} from "lucide-react";
import type { PortalCommand, PortalNavSection, PortalUser } from "@/config/portal-nav";

export const facultyUser: PortalUser = {
  name: "Dr. Meera Nair",
  role: "Faculty",
  initials: "MN",
  email: "faculty@iice.dev",
};

export const facultyNav: PortalNavSection[] = [
  {
    label: "Overview",
    items: [{ title: "Dashboard", href: "/faculty", icon: LayoutDashboard, ready: true }],
  },
  {
    label: "Teaching",
    items: [
      { title: "Attendance", href: "/faculty/attendance", icon: CalendarCheck, ready: true, badge: "2" },
      { title: "My Classes", href: "/faculty/classes", icon: GraduationCap, ready: true },
      { title: "Students", href: "/faculty/students", icon: Users, ready: true },
    ],
  },
  {
    label: "Content",
    items: [
      { title: "Notes & Resources", href: "/faculty/notes", icon: FileUp, ready: true },
      { title: "Assignments", href: "/faculty/assignments", icon: ClipboardList, ready: true },
    ],
  },
  {
    label: "System",
    items: [{ title: "Settings", href: "/faculty/settings", icon: Settings, ready: true }],
  },
];

export const facultyCommands: PortalCommand[] = [
  { label: "Dashboard", hint: "Teaching overview", href: "/faculty", icon: LayoutDashboard },
  { label: "Attendance", hint: "Mark today's attendance", href: "/faculty/attendance", icon: CalendarCheck },
  { label: "My Classes", hint: "Your batches & courses", href: "/faculty/classes", icon: GraduationCap },
  { label: "Students", hint: "Roster & performance", href: "/faculty/students", icon: Users },
  { label: "Notes & Resources", hint: "Upload learning material", href: "/faculty/notes", icon: FileUp },
  { label: "Assignments", hint: "Create & grade tasks", href: "/faculty/assignments", icon: ClipboardList },
  { label: "Settings", hint: "Profile & preferences", href: "/faculty/settings", icon: Settings },
  { label: "Public site", hint: "Browse the catalog", href: "/", icon: Home },
];
