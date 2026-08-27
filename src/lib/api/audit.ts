import type { AuditAction, AuditEntry } from "@/data/admin-audit";

function relativeTime(date: Date): string {
  const diff = Date.now() - date.getTime();
  const mins = Math.round(diff / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins} minute${mins === 1 ? "" : "s"} ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `Today, ${date.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true })}`;
  const days = Math.round(hrs / 24);
  if (days === 1) return `Yesterday, ${date.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true })}`;
  if (days < 7) return `${days} days ago`;
  return date.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

/** Normalize an audit entry from either the DB (`_id`/`at` Date) or seed (`id`/`at` string) shape. */
function normalize(raw: any): AuditEntry {
  return {
    id: raw.id ?? String(raw._id ?? ""),
    actor: raw.actor ?? "System",
    role: raw.role ?? "—",
    action: (raw.action ?? "update") as AuditAction,
    target: raw.target ?? "",
    field: raw.field ?? undefined,
    before: raw.before ?? undefined,
    after: raw.after ?? undefined,
    at: raw.at ? (isNaN(Date.parse(raw.at)) ? String(raw.at) : relativeTime(new Date(raw.at))) : "Recently",
    ip: raw.ip ?? "—",
  };
}

export async function fetchAuditLog(): Promise<AuditEntry[]> {
  const res = await fetch("/api/admin/audit", { cache: "no-store" });
  if (!res.ok) throw new Error(`Failed to load audit log (${res.status})`);
  const data = await res.json();
  return (data.entries ?? []).map(normalize);
}
