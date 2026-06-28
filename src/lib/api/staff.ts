export interface StaffMember {
  id: string;
  name: string;
  email: string;
  role: string;
  status: "active" | "suspended";
  emailVerified: boolean;
  lastLoginAt: string | null;
  createdAt: string | null;
}

export const ASSIGNABLE_ROLES = ["admin", "counselor", "faculty", "finance"] as const;

export const ROLE_LABEL: Record<string, string> = {
  super_admin: "Super Admin",
  admin: "Admin",
  counselor: "Counselor",
  faculty: "Faculty",
  finance: "Finance",
};

async function send(url: string, method: string, body?: unknown): Promise<{ ok: boolean; message?: string }> {
  try {
    const res = await fetch(url, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = await res.json().catch(() => ({}));
    return { ok: res.ok && data.ok === true, message: data.message };
  } catch {
    return { ok: false, message: "Network error." };
  }
}

export async function fetchStaff(): Promise<StaffMember[]> {
  const res = await fetch("/api/admin/staff", { cache: "no-store" });
  if (!res.ok) return [];
  const data = await res.json().catch(() => ({}));
  return data.staff ?? [];
}

export const createStaff = (payload: { name: string; email: string; password: string; role: string }) =>
  send("/api/admin/staff", "POST", payload);

export const updateStaff = (id: string, payload: { role?: string; status?: string; password?: string }) =>
  send(`/api/admin/staff/${encodeURIComponent(id)}`, "PATCH", payload);

export const deleteStaff = (id: string) => send(`/api/admin/staff/${encodeURIComponent(id)}`, "DELETE");
