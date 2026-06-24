import { students } from "@/data/admin-students";
import { leads } from "@/data/leads";
import { adminCourses } from "@/data/admin-courses";
import { faculty } from "@/data/admin-faculty";
import { exams } from "@/data/admin-exams";
import { certificates } from "@/data/certificates";

export type SearchType = "Student" | "Lead" | "Course" | "Faculty" | "Exam" | "Certificate";

export interface SearchEntry {
  id: string;
  type: SearchType;
  title: string;
  subtitle: string;
  href: string;
  keywords: string;
}

function entry(type: SearchType, id: string, title: string, subtitle: string, modulePath: string): SearchEntry {
  return {
    id,
    type,
    title,
    subtitle,
    // Deep-link with ?q= so the destination module pre-filters to this record.
    href: `${modulePath}?q=${encodeURIComponent(title)}`,
    keywords: `${title} ${subtitle} ${id}`.toLowerCase(),
  };
}

/** Flat, searchable index of every admin record, built from the seed datasets. */
export const searchIndex: SearchEntry[] = [
  ...students.map((s) => entry("Student", s.id, s.name, `${s.email} · ${s.course}`, "/admin/students")),
  ...leads.map((l) => entry("Lead", l.id, l.name, `${l.course} · ${l.city}`, "/admin/leads")),
  ...adminCourses.map((c) => entry("Course", c.id, c.title, `${c.category} · ${c.enrollments} enrolled`, "/admin/courses")),
  ...faculty.map((f) => entry("Faculty", f.id, f.name, `${f.department} · ${f.designation}`, "/admin/faculty")),
  ...exams.map((e) => entry("Exam", e.id, e.title, `${e.course} · ${e.date}`, "/admin/exams")),
  ...certificates.map((c) => entry("Certificate", c.number, c.studentName, `${c.course} · ${c.number}`, "/admin/certificates")),
];

/** Substring search across all records; capped so the palette stays tidy. */
export function searchEntities(query: string, limit = 6): SearchEntry[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return searchIndex.filter((e) => e.keywords.includes(q)).slice(0, limit);
}
