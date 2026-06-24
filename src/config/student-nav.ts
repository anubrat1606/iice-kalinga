import {
  BookOpen,
  CalendarCheck,
  CreditCard,
  FileText,
  Home,
  LayoutDashboard,
  Library,
  Settings,
  Trophy,
} from "lucide-react";
import type { PortalCommand, PortalNavSection, PortalUser } from "@/config/portal-nav";

export const studentUser: PortalUser = {
  name: "Ishaan Rao",
  role: "Student",
  initials: "IR",
  email: "student@iice.dev",
};

export const studentNav: PortalNavSection[] = [
  {
    label: "Overview",
    items: [{ title: "Dashboard", href: "/student/dashboard", icon: LayoutDashboard, ready: true }],
  },
  {
    label: "Learning",
    items: [
      { title: "My Courses", href: "/student/courses", icon: BookOpen, ready: true, badge: "3" },
      { title: "Notes & Library", href: "/student/notes", icon: Library, ready: true },
    ],
  },
  {
    label: "Assessments",
    items: [
      { title: "Examinations", href: "/student/exams", icon: CalendarCheck, ready: true },
      { title: "Results", href: "/student/results", icon: Trophy, ready: true },
      { title: "Attendance", href: "/student/attendance", icon: FileText, ready: true },
    ],
  },
  {
    label: "Account",
    items: [
      { title: "Payments", href: "/student/payments", icon: CreditCard, ready: true },
      { title: "Settings", href: "/student/settings", icon: Settings, ready: true },
    ],
  },
];

export const studentCommands: PortalCommand[] = [
  { label: "Dashboard", hint: "Your learning overview", href: "/student/dashboard", icon: LayoutDashboard },
  { label: "My Courses", hint: "Continue learning", href: "/student/courses", icon: BookOpen },
  { label: "Notes & Library", hint: "Resources for your courses", href: "/student/notes", icon: Library },
  { label: "Examinations", hint: "Register & download hall tickets", href: "/student/exams", icon: CalendarCheck },
  { label: "Results", hint: "Marks & academic standing", href: "/student/results", icon: Trophy },
  { label: "Attendance", hint: "Class attendance record", href: "/student/attendance", icon: FileText },
  { label: "Payments", hint: "Fees, installments & receipts", href: "/student/payments", icon: CreditCard },
  { label: "Settings", hint: "Profile & preferences", href: "/student/settings", icon: Settings },
  { label: "Public site", hint: "Browse the catalog", href: "/", icon: Home },
];
