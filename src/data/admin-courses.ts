import { courses } from "@/data/courses";

export type CourseStatus = "published" | "draft" | "archived";

export interface AdminCourse {
  id: string;
  title: string;
  stream: string;
  category: string;
  fees: number;
  durationMonths: number;
  enrollments: number;
  status: CourseStatus;
}

export const courseStatusMeta: Record<CourseStatus, { label: string; badge: string }> = {
  published: { label: "Published", badge: "bg-success/12 text-success" },
  draft: { label: "Draft", badge: "bg-warning/15 text-warning" },
  archived: { label: "Archived", badge: "bg-muted text-muted-foreground" },
};

export const adminCourses: AdminCourse[] = courses.map((c, i) => ({
  id: c.slug,
  title: c.title,
  stream: c.stream,
  category: c.category,
  fees: c.fees,
  durationMonths: c.durationMonths,
  enrollments: 0,
  status: (i >= courses.length - 2 ? "draft" : "published") as CourseStatus,
}));

export const courseCategoryOptions = [
  "University Programs",
  "Programming & Development",
  "Accounting & Office",
  "Designing & DTP",
  "Certification",
];
