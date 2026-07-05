import type { StudentRecord, StudentStatus } from "@/data/admin-students";

function normalize(raw: any): StudentRecord {
  return {
    id: raw.id ?? raw.studentId ?? String(raw._id ?? ""),
    name: raw.name ?? "",
    email: raw.email ?? "",
    phone: raw.phone ?? "—",
    city: raw.city ?? "—",
    course: raw.course ?? "",
    batch: raw.batch ?? "Unassigned",
    status: (raw.status as StudentStatus) ?? "active",
    joined: raw.joined ?? (raw.joinedAt ? String(raw.joinedAt).slice(0, 10) : "—"),
    feesTotal: raw.feesTotal ?? 0,
    feesPaid: raw.feesPaid ?? 0,
    attendance: raw.attendance ?? 0,
    courses: Array.isArray(raw.courses) ? raw.courses : [],
    installments: Array.isArray(raw.installments)
      ? raw.installments.map((i: any) => ({
          id: String(i.id ?? i._id ?? ""),
          label: i.label ?? "",
          amount: i.amount ?? 0,
          dueDate: i.dueDate ?? "",
          status: i.status === "paid" ? "paid" : "pending",
          paidDate: i.paidDate,
          paymentId: i.paymentId,
        }))
      : [],
  };
}

export async function fetchStudents(): Promise<StudentRecord[]> {
  const res = await fetch("/api/admin/students", { cache: "no-store" });
  if (!res.ok) throw new Error(`Failed to load students (${res.status})`);
  const data = await res.json();
  return (data.students ?? []).map(normalize);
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

export const createStudent = (s: StudentRecord) => send("/api/admin/students", "POST", s);
export const bulkCreateStudents = (students: StudentRecord[]) =>
  send("/api/admin/students/bulk", "POST", { students });
export const setStudentStatus = (id: string, status: StudentStatus) =>
  send(`/api/admin/students/${encodeURIComponent(id)}`, "PATCH", { action: "status", value: status });
export const deleteStudent = (id: string) => send(`/api/admin/students/${encodeURIComponent(id)}`, "DELETE");

/** Returns the parsed result so the UI can surface validation errors (unlike fire-and-forget `send`). */
async function patch(id: string, payload: unknown): Promise<{ ok: boolean; message?: string; email?: string }> {
  try {
    const res = await fetch(`/api/admin/students/${encodeURIComponent(id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    return { ok: res.ok && data.ok === true, message: data.message, email: data.email };
  } catch {
    return { ok: false, message: "Network error." };
  }
}

export const editStudent = (id: string, fields: Partial<StudentRecord>) => patch(id, { action: "edit", ...fields });
export const setStudentCredentials = (id: string, payload: { email?: string; password?: string }) =>
  patch(id, { action: "credentials", ...payload });
