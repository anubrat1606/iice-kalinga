import type { Certificate } from "@/data/certificates";

function normalize(raw: any): Certificate {
  return {
    number: raw.number ?? "",
    studentName: raw.studentName ?? "",
    course: raw.course ?? "",
    completionDate: raw.completionDate ? String(raw.completionDate).slice(0, 10) : "",
    grade: raw.grade ?? "—",
    status: raw.status === "revoked" ? "revoked" : "valid",
  };
}

export async function fetchCertificates(): Promise<Certificate[]> {
  const res = await fetch("/api/admin/certificates", { cache: "no-store" });
  if (!res.ok) throw new Error(`Failed to load certificates (${res.status})`);
  const data = await res.json();
  return (data.certificates ?? []).map(normalize);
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

export const issueCertificate = (cert: Certificate) => send("/api/admin/certificates", "POST", cert);
export const setCertificateStatus = (number: string, status: "valid" | "revoked") =>
  send(`/api/admin/certificates/${encodeURIComponent(number)}`, "PATCH", { action: "status", value: status });
