import type { Branch } from "@/data/admin-settings";

export interface GeneralSettings {
  name: string;
  tagline: string;
  email: string;
  phone: string;
  address: string;
  academicYear: string;
}

export interface SiteSettings {
  general: GeneralSettings;
  branches: Branch[];
  notifications: Record<string, Record<string, boolean>>;
}

export async function fetchSettings(): Promise<SiteSettings> {
  const res = await fetch("/api/admin/settings", { cache: "no-store" });
  if (!res.ok) throw new Error(`Failed to load settings (${res.status})`);
  const data = await res.json();
  return data.settings;
}

async function patch(body: Partial<SiteSettings>) {
  await fetch("/api/admin/settings", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

export const saveGeneralSettings = (general: GeneralSettings) => patch({ general });
export const saveBranches = (branches: Branch[]) => patch({ branches });
export const saveNotifications = (notifications: SiteSettings["notifications"]) => patch({ notifications });
