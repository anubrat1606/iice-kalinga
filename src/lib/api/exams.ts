import type { ExamRow } from "@/data/admin-exams";

function normalize(raw: any): ExamRow {
  return {
    id: raw.id ?? raw.examId ?? String(raw._id ?? ""),
    title: raw.title ?? "",
    course: raw.course ?? "",
    date: raw.date ?? "",
    time: raw.time ?? "",
    mode: raw.mode ?? "Online",
    durationMins: raw.durationMins ?? 90,
    totalMarks: raw.totalMarks ?? 100,
    fee: raw.fee ?? 0,
    registrations: raw.registrations ?? 0,
    status: raw.status ?? "scheduled",
  };
}

export async function fetchExams(): Promise<ExamRow[]> {
  const res = await fetch("/api/admin/exams", { cache: "no-store" });
  if (!res.ok) throw new Error(`Failed to load exams (${res.status})`);
  const data = await res.json();
  return (data.exams ?? []).map(normalize);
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

export const createExam = (e: ExamRow) => send("/api/admin/exams", "POST", e);
export const publishExam = (id: string) => send(`/api/admin/exams/${encodeURIComponent(id)}`, "PATCH", { action: "publish" });
export const deleteExam = (id: string) => send(`/api/admin/exams/${encodeURIComponent(id)}`, "DELETE");
