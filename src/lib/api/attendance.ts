export type AttendanceStatus = "present" | "late" | "absent";

export interface RosterRow {
  id: string;
  studentId: string;
  name: string;
  roll: string;
  status: AttendanceStatus;
  saved: boolean;
}

export interface RosterResult {
  ok: boolean;
  roster?: RosterRow[];
  message?: string;
}

export async function fetchRoster(batch: string, date: string): Promise<RosterResult> {
  try {
    const res = await fetch(`/api/attendance?batch=${encodeURIComponent(batch)}&date=${date}`, { cache: "no-store" });
    return res.json();
  } catch {
    return { ok: false, message: "Network error." };
  }
}

export async function saveAttendance(payload: {
  batch: string;
  date: string;
  records: Array<{ student: string; status: AttendanceStatus }>;
}): Promise<{ ok: boolean; count?: number; message?: string }> {
  try {
    const res = await fetch("/api/attendance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    return res.json();
  } catch {
    return { ok: false, message: "Network error." };
  }
}
