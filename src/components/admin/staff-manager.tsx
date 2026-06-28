"use client";

import * as React from "react";
import {
  CheckCircle2,
  KeyRound,
  Loader2,
  MoreHorizontal,
  ShieldCheck,
  Trash2,
  UserPlus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  ASSIGNABLE_ROLES,
  ROLE_LABEL,
  createStaff,
  deleteStaff,
  fetchStaff,
  updateStaff,
  type StaffMember,
} from "@/lib/api/staff";
import { initials, cn } from "@/lib/utils";

const roleTone: Record<string, string> = {
  super_admin: "bg-primary/12 text-primary",
  admin: "bg-primary/12 text-primary",
  counselor: "bg-info/12 text-info",
  faculty: "bg-success/12 text-success",
  finance: "bg-warning/15 text-warning",
};

function relTime(iso: string | null) {
  if (!iso) return "Never";
  const diff = Date.now() - new Date(iso).getTime();
  const d = Math.floor(diff / 86400000);
  if (d === 0) return "Today";
  if (d === 1) return "Yesterday";
  if (d < 30) return `${d} days ago`;
  return new Date(iso).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

export function StaffManager() {
  const [staff, setStaff] = React.useState<StaffMember[] | null>(null);
  const [addOpen, setAddOpen] = React.useState(false);
  const [resetFor, setResetFor] = React.useState<StaffMember | null>(null);
  const [err, setErr] = React.useState("");

  const load = React.useCallback(async () => {
    setStaff(await fetchStaff());
  }, []);
  React.useEffect(() => {
    void load();
  }, [load]);

  const onCreate = async (payload: { name: string; email: string; password: string; role: string }) => {
    const res = await createStaff(payload);
    if (res.ok) {
      setAddOpen(false);
      setErr("");
      await load();
    }
    return res;
  };

  const onRole = async (m: StaffMember, role: string) => {
    setStaff((s) => s?.map((x) => (x.id === m.id ? { ...x, role } : x)) ?? s);
    const res = await updateStaff(m.id, { role });
    if (!res.ok) setErr(res.message || "Couldn't change role.");
    await load();
  };

  const onStatus = async (m: StaffMember) => {
    const next = m.status === "active" ? "suspended" : "active";
    setStaff((s) => s?.map((x) => (x.id === m.id ? { ...x, status: next } : x)) ?? s);
    const res = await updateStaff(m.id, { status: next });
    if (!res.ok) setErr(res.message || "Couldn't update status.");
    await load();
  };

  const onDelete = async (m: StaffMember) => {
    setStaff((s) => s?.filter((x) => x.id !== m.id) ?? s);
    const res = await deleteStaff(m.id);
    if (!res.ok) setErr(res.message || "Couldn't remove account.");
    await load();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <ShieldCheck className="size-4 text-primary" />
          {staff ? `${staff.length} staff account${staff.length === 1 ? "" : "s"} with portal access` : "Loading team…"}
        </div>
        <Button variant="gradient" onClick={() => { setErr(""); setAddOpen(true); }}>
          <UserPlus className="size-4" /> Add staff
        </Button>
      </div>

      {err && <p className="text-sm font-medium text-destructive">{err}</p>}

      <div className="card-surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th className="px-5 py-3 font-medium">Member</th>
                <th className="px-5 py-3 font-medium">Role</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium">Last login</th>
                <th className="px-5 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {staff === null &&
                Array.from({ length: 4 }).map((_, i) => (
                  <tr key={i}>
                    <td className="px-5 py-4" colSpan={5}><Skeleton className="h-8 w-full" /></td>
                  </tr>
                ))}

              {staff?.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-sm text-muted-foreground">
                    No staff accounts yet. Add your first team member.
                  </td>
                </tr>
              )}

              {staff?.map((m) => (
                <tr key={m.id} className="transition-colors hover:bg-accent/40">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <span className="inline-flex size-9 items-center justify-center rounded-full bg-gradient-brand text-xs font-semibold text-white">
                        {initials(m.name)}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-medium">{m.name}</p>
                        <p className="truncate text-xs text-muted-foreground">{m.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className={cn("inline-flex rounded-full px-2.5 py-1 text-xs font-semibold", roleTone[m.role] ?? "bg-muted text-muted-foreground")}>
                      {ROLE_LABEL[m.role] ?? m.role}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className={cn("inline-flex items-center gap-1.5 text-xs font-medium", m.status === "active" ? "text-success" : "text-destructive")}>
                      <span className={cn("size-1.5 rounded-full", m.status === "active" ? "bg-success" : "bg-destructive")} />
                      {m.status === "active" ? "Active" : "Suspended"}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-muted-foreground">{relTime(m.lastLoginAt)}</td>
                  <td className="px-5 py-3.5 text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <button aria-label={`Actions for ${m.name}`} className="inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent cursor-pointer">
                          <MoreHorizontal className="size-4" />
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <div className="px-2 py-1.5 text-xs font-medium text-muted-foreground">Change role</div>
                        {ASSIGNABLE_ROLES.map((r) => (
                          <DropdownMenuItem key={r} disabled={m.role === r} onClick={() => onRole(m, r)}>
                            {ROLE_LABEL[r]}
                          </DropdownMenuItem>
                        ))}
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => { setErr(""); setResetFor(m); }}><KeyRound /> Reset password</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => onStatus(m)}>
                          {m.status === "active" ? "Suspend" : "Reactivate"}
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem destructive onClick={() => onDelete(m)}><Trash2 /> Remove account</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <AddStaffDialog open={addOpen} onOpenChange={setAddOpen} onCreate={onCreate} />
      <ResetPasswordDialog member={resetFor} onClose={() => setResetFor(null)} onReload={load} />
    </div>
  );
}

function AddStaffDialog({
  open,
  onOpenChange,
  onCreate,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onCreate: (p: { name: string; email: string; password: string; role: string }) => Promise<{ ok: boolean; message?: string }>;
}) {
  const [form, setForm] = React.useState({ name: "", email: "", password: "", role: "faculty" });
  const [error, setError] = React.useState("");
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    if (open) {
      setForm({ name: "", email: "", password: "", role: "faculty" });
      setError("");
    }
  }, [open]);

  const selectCls =
    "h-11 w-full appearance-none rounded-xl border border-input bg-background/60 px-3.5 text-sm focus-visible:border-primary/60 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/15";

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) return setError("Name and email are required.");
    if (form.password.trim().length < 8) return setError("Password must be at least 8 characters.");
    setSaving(true);
    const res = await onCreate({ name: form.name.trim(), email: form.email.trim(), password: form.password.trim(), role: form.role });
    setSaving(false);
    if (!res.ok) setError(res.message || "Couldn't create the account.");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add a staff account</DialogTitle>
          <DialogDescription>Create a portal login with a role. The account is active and verified immediately.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="fname">Full name</Label>
              <Input id="fname" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Sandeep Rao" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="frole">Role</Label>
              <select id="frole" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className={selectCls}>
                {ASSIGNABLE_ROLES.map((r) => (
                  <option key={r} value={r}>{ROLE_LABEL[r]}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="femail">Email</Label>
            <Input id="femail" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="name@iicekalinga.edu.in" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="fpass">Temporary password</Label>
            <Input id="fpass" type="text" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="min. 8 characters" />
          </div>
          {error && <p className="text-sm font-medium text-destructive">{error}</p>}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" variant="gradient" disabled={saving}>
              {saving ? <Loader2 className="size-4 animate-spin" /> : <CheckCircle2 className="size-4" />} Create account
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function ResetPasswordDialog({
  member,
  onClose,
  onReload,
}: {
  member: StaffMember | null;
  onClose: () => void;
  onReload: () => Promise<void>;
}) {
  const [password, setPassword] = React.useState("");
  const [error, setError] = React.useState("");
  const [state, setState] = React.useState<"idle" | "saving" | "ok">("idle");

  React.useEffect(() => {
    if (member) {
      setPassword("");
      setError("");
      setState("idle");
    }
  }, [member]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!member) return;
    if (password.trim().length < 8) return setError("Password must be at least 8 characters.");
    setState("saving");
    const res = await updateStaff(member.id, { password: password.trim() });
    if (res.ok) {
      setState("ok");
      await onReload();
      setTimeout(onClose, 1200);
    } else {
      setState("idle");
      setError(res.message || "Couldn't reset password.");
    }
  };

  return (
    <Dialog open={!!member} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Reset password</DialogTitle>
          <DialogDescription>{member ? `Set a new password for ${member.name}.` : ""}</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="rpass">New password</Label>
            <Input id="rpass" type="text" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="min. 8 characters" />
          </div>
          {error && <p className="text-sm font-medium text-destructive">{error}</p>}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" variant="gradient" disabled={state !== "idle"}>
              {state === "saving" ? <Loader2 className="size-4 animate-spin" /> : state === "ok" ? <CheckCircle2 className="size-4" /> : <KeyRound className="size-4" />}
              {state === "ok" ? "Updated" : "Set password"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
