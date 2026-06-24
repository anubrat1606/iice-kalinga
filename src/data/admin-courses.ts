import { courses } from "@/data/courses";

export type CourseStatus = "published" | "draft" | "archived";

export interface AdminCourse {
  id: string;
  title: string;
  category: string;
  thumbnail: string;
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

export const adminCourses: AdminCourse[] = [
  ...courses.map((c, i) => ({
    id: c.slug,
    title: c.title,
    category: c.category,
    thumbnail: c.thumbnail,
    fees: c.fees,
    durationMonths: c.durationMonths,
    enrollments: c.learners,
    status: (i === courses.length - 1 ? "draft" : "published") as CourseStatus,
  })),
  {
    id: "intro-python-2024",
    title: "Intro to Python (2024)",
    category: "Technology",
    thumbnail: "https://images.unsplash.com/photo-1526379095098-d400fd0bf935?auto=format&fit=crop&w=1200&q=80",
    fees: 18000,
    durationMonths: 2,
    enrollments: 320,
    status: "archived",
  },
];

export const courseCategoryOptions = [
  "Technology",
  "Data & AI",
  "Design",
  "Business",
  "Finance",
  "Healthcare",
];
