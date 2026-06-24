import type { AdminCourse, CourseStatus } from "@/data/admin-courses";

function normalize(raw: any): AdminCourse {
  return {
    id: raw.id ?? raw.slug ?? String(raw._id ?? ""),
    title: raw.title ?? "",
    category: raw.category ?? "",
    thumbnail: raw.thumbnail ?? "",
    fees: raw.fees ?? 0,
    durationMonths: raw.durationMonths ?? 1,
    enrollments: raw.enrollments ?? 0,
    status: (raw.status as CourseStatus) ?? "draft",
  };
}

export async function fetchCourses(): Promise<AdminCourse[]> {
  const res = await fetch("/api/admin/courses", { cache: "no-store" });
  if (!res.ok) throw new Error(`Failed to load courses (${res.status})`);
  const data = await res.json();
  return (data.courses ?? []).map(normalize);
}

async function send(url: string, method: string, body?: unknown) {
  try {
    await fetch(url, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    // Optimistic UI: demo mode (no DB) returns 503; local state is the source of truth.
  }
}

export const saveCourse = (course: AdminCourse, isNew: boolean) =>
  isNew
    ? send("/api/admin/courses", "POST", course)
    : send(`/api/admin/courses/${encodeURIComponent(course.id)}`, "PATCH", { action: "update", ...course });
export const setCourseStatus = (id: string, status: CourseStatus) =>
  send(`/api/admin/courses/${encodeURIComponent(id)}`, "PATCH", { action: "status", value: status });
export const deleteCourse = (id: string) => send(`/api/admin/courses/${encodeURIComponent(id)}`, "DELETE");
