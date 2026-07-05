import {
  Award,
  Banknote,
  BellRing,
  BookOpen,
  Megaphone,
  CalendarCheck,
  ClipboardCheck,
  FileBarChart,
  GraduationCap,
  KeyRound,
  LayoutDashboard,
  ScrollText,
  Settings,
  ShieldCheck,
  UserCog,
  Users,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export interface AdminNavItem {
  title: string;
  href: string;
  icon: LucideIcon;
  ready?: boolean;
  badge?: string;
}

export interface AdminNavSection {
  label: string;
  items: AdminNavItem[];
}

export const adminNav: AdminNavSection[] = [
  {
    label: "Overview",
    items: [{ title: "Dashboard", href: "/admin", icon: LayoutDashboard, ready: true }],
  },
  {
    label: "Admissions",
    items: [
      { title: "Lead CRM", href: "/admin/leads", icon: Users, ready: true, badge: "12" },
      { title: "Students", href: "/admin/students", icon: GraduationCap, ready: true },
      { title: "Faculty", href: "/admin/faculty", icon: UserCog, ready: true },
    ],
  },
  {
    label: "Academics",
    items: [
      { title: "Courses", href: "/admin/courses", icon: BookOpen, ready: true },
      { title: "Attendance", href: "/admin/attendance", icon: ClipboardCheck, ready: true },
      { title: "Examinations", href: "/admin/exams", icon: CalendarCheck, ready: true },
      { title: "Certificates", href: "/admin/certificates", icon: Award, ready: true },
    ],
  },
  {
    label: "Operations",
    items: [
      { title: "Finance", href: "/admin/finance", icon: Banknote, ready: true },
      { title: "Alerts", href: "/admin/alerts", icon: BellRing, ready: true },
      { title: "Announcements", href: "/admin/broadcast", icon: Megaphone, ready: true },
      { title: "Reports", href: "/admin/reports", icon: FileBarChart, ready: true },
      { title: "Audit Logs", href: "/admin/audit", icon: ScrollText, ready: true },
    ],
  },
  {
    label: "System",
    items: [
      { title: "Staff & Access", href: "/admin/staff", icon: KeyRound, ready: true },
      { title: "Security", href: "/admin/security", icon: ShieldCheck, ready: true },
      { title: "Settings", href: "/admin/settings", icon: Settings, ready: true },
    ],
  },
];
