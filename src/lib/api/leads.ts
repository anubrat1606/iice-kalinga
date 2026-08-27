import type { Lead } from "@/data/leads";
import type { LeadStatus } from "@/config/site";

/** Normalize a lead from either the DB (leadId/_id, Date fields) or seed (id) shape. */
function normalize(raw: any): Lead {
  return {
    id: raw.id ?? raw.leadId ?? String(raw._id ?? ""),
    name: raw.name ?? "",
    phone: raw.phone ?? "",
    email: raw.email ?? "",
    city: raw.city ?? "",
    course: raw.course ?? "",
    status: raw.status ?? "new",
    source: raw.source ?? "Website",
    assignedTo: raw.assignedTo ?? null,
    score: raw.score ?? 0,
    value: raw.value ?? 0,
    createdAt: raw.createdAt ? String(raw.createdAt).slice(0, 10) : "",
    lastActivity: raw.lastActivity ?? "Recently",
    events: Array.isArray(raw.events)
      ? raw.events.map((e: any) => ({
          id: String(e.id ?? e._id ?? `${e.type}-${e.text}`),
          type: e.type,
          text: e.text,
          by: e.by ?? "System",
          at: typeof e.at === "string" && !e.at.includes("T") ? e.at : "Just now",
        }))
      : [],
  };
}

export async function fetchLeads(): Promise<Lead[]> {
  const res = await fetch("/api/admin/leads", { cache: "no-store" });
  if (!res.ok) throw new Error(`Failed to load leads (${res.status})`);
  const data = await res.json();
  return (data.leads ?? []).map(normalize);
}

async function patch(id: string, body: Record<string, unknown>) {
  try {
    await fetch(`/api/admin/leads/${encodeURIComponent(id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    // Optimistic UI: in demo mode (no DB) the PATCH 503s and we keep local state.
  }
}

export const updateLeadStatus = (id: string, status: LeadStatus) => patch(id, { action: "status", value: status });
export const assignLead = (id: string, owner: string | null) => patch(id, { action: "assign", value: owner });
export const addLeadNote = (id: string, text: string) => patch(id, { action: "note", text });

export async function createLead(input: {
  name: string;
  phone: string;
  email: string;
  city: string;
  course: string;
  source?: string;
}): Promise<Lead> {
  const res = await fetch("/api/admin/leads", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Failed to create lead.");
  return normalize(data.lead);
}
