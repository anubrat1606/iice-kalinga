import type { FacultyRecord, FacultyStatus } from "@/data/admin-faculty";

function normalize(raw: any): FacultyRecord {
  return {
    id: raw.id ?? raw.facultyId ?? String(raw._id ?? ""),
    name: raw.name ?? "",
    email: raw.email ?? "",
    phone: raw.phone ?? "—",
    department: raw.department ?? "—",
    designation: raw.designation ?? "Faculty",
    courses: Array.isArray(raw.courses) ? raw.courses : [],
    status: (raw.status as FacultyStatus) ?? "active",
    joined: raw.joined ?? (raw.joinedAt ? String(raw.joinedAt).slice(0, 10) : "—"),
    rating: raw.rating ?? 0,
  };
}

export async function fetchFaculty(): Promise<FacultyRecord[]> {
  const res = await fetch("/api/admin/faculty", { cache: "no-store" });
  if (!res.ok) throw new Error(`Failed to load faculty (${res.status})`);
  const data = await res.json();
  return (data.faculty ?? []).map(normalize);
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

export const createFaculty = (f: FacultyRecord) => send("/api/admin/faculty", "POST", f);
export const setFacultyStatus = (id: string, status: FacultyStatus) =>
  send(`/api/admin/faculty/${encodeURIComponent(id)}`, "PATCH", { action: "status", value: status });
export const deleteFaculty = (id: string) => send(`/api/admin/faculty/${encodeURIComponent(id)}`, "DELETE");
