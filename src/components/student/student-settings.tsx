"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  Check,
  KeyRound,
  Laptop,
  Loader2,
  LogOut,
  Moon,
  Save,
  ShieldCheck,
  Sun,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { studentProfile } from "@/data/student-exams";
import { initials, cn } from "@/lib/utils";
import { changePassword } from "@/lib/api/account";

function SavedHint({ show }: { show: boolean }) {
  return (
    <AnimatePresence>
      {show && (
        <motion.span
          initial={{ opacity: 0, x: -6 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0 }}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-success"
        >
          <Check className="size-4" /> Saved
        </motion.span>
      )}
    </AnimatePresence>
  );
}

function useSaved() {
  const [saved, setSaved] = React.useState(false);
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const trigger = () => {
    setSaved(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setSaved(false), 2500);
  };
  React.useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);
  return [saved, trigger] as const;
}

export interface StudentSettingsProfile {
  name: string;
  email: string;
  phone: string;
  roll: string;
}

export function StudentSettings({ profile }: { profile?: StudentSettingsProfile }) {
  return (
    <Tabs defaultValue="profile" className="space-y-6">
      <TabsList className="w-full max-w-xl">
        <TabsTrigger value="profile" className="flex-1">Profile</TabsTrigger>
        <TabsTrigger value="security" className="flex-1">Security</TabsTrigger>
        <TabsTrigger value="notifications" className="flex-1">Notifications</TabsTrigger>
        <TabsTrigger value="appearance" className="flex-1">Appearance</TabsTrigger>
      </TabsList>

      <TabsContent value="profile"><ProfileTab profile={profile} /></TabsContent>
      <TabsContent value="security"><SecurityTab /></TabsContent>
      <TabsContent value="notifications"><NotificationsTab /></TabsContent>
      <TabsContent value="appearance"><AppearanceTab /></TabsContent>
    </Tabs>
  );
}

function ProfileTab({ profile }: { profile?: StudentSettingsProfile }) {
  const roll = profile?.roll ?? studentProfile.roll;
  const [form, setForm] = React.useState({
    name: profile?.name ?? studentProfile.name,
    email: profile?.email ?? studentProfile.email,
    phone: profile?.phone || "+91 98765 43210",
    bio: "Aspiring full-stack developer. Currently building my capstone project.",
  });
  const [saved, save] = useSaved();
  const field = (k: keyof typeof form, v: string) => setForm((f) => ({ ...f, [k]: v }));

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
      className="card-surface max-w-2xl p-6"
    >
      <h3 className="font-display text-base font-semibold tracking-tight">Profile</h3>
      <p className="mt-0.5 text-sm text-muted-foreground">Your personal details and how we reach you.</p>

      <div className="mt-6 flex items-center gap-4">
        <Avatar className="size-16">
          <AvatarFallback className="bg-gradient-brand text-lg font-semibold text-white">
            {initials(form.name)}
          </AvatarFallback>
        </Avatar>
        <div>
          <Button type="button" variant="outline" size="sm">Change photo</Button>
          <p className="mt-1.5 text-xs text-muted-foreground">JPG or PNG, up to 2 MB.</p>
        </div>
      </div>

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="p-name">Full name</Label>
          <Input id="p-name" value={form.name} onChange={(e) => field("name", e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="p-roll">Roll number</Label>
          <Input id="p-roll" value={roll} readOnly className="font-mono text-sm text-muted-foreground" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="p-email">Email</Label>
          <Input id="p-email" type="email" value={form.email} onChange={(e) => field("email", e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="p-phone">Phone</Label>
          <Input id="p-phone" value={form.phone} onChange={(e) => field("phone", e.target.value)} />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="p-bio">About</Label>
          <Textarea id="p-bio" value={form.bio} onChange={(e) => field("bio", e.target.value)} className="min-h-[80px]" />
        </div>
      </div>

      <div className="mt-6 flex items-center gap-4">
        <Button type="submit" variant="gradient">
          <Save className="size-4" /> Save changes
        </Button>
        <SavedHint show={saved} />
      </div>
    </form>
  );
}

function SecurityTab() {
  const [pw, setPw] = React.useState({ current: "", next: "", confirm: "" });
  const [error, setError] = React.useState("");
  const [saved, save] = useSaved();
  const [twoFA, setTwoFA] = React.useState(false);

  const [busy, setBusy] = React.useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pw.next.length < 8) return setError("New password must be at least 8 characters.");
    if (pw.next !== pw.confirm) return setError("New passwords do not match.");
    setError("");
    setBusy(true);
    const res = await changePassword(pw.current, pw.next);
    setBusy(false);
    if (!res.ok) return setError(res.message);
    setPw({ current: "", next: "", confirm: "" });
    save();
  };

  return (
    <div className="grid max-w-2xl gap-6">
      <form onSubmit={submit} className="card-surface p-6">
        <h3 className="font-display text-base font-semibold tracking-tight">Change password</h3>
        <p className="mt-0.5 text-sm text-muted-foreground">Use a strong password you don't reuse elsewhere.</p>

        <div className="mt-6 space-y-5">
          <div className="space-y-2">
            <Label htmlFor="pw-current">Current password</Label>
            <Input id="pw-current" type="password" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} placeholder="••••••••" />
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="pw-next">New password</Label>
              <Input id="pw-next" type="password" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} placeholder="At least 8 characters" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="pw-confirm">Confirm new password</Label>
              <Input id="pw-confirm" type="password" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} placeholder="Re-enter new password" />
            </div>
          </div>
        </div>

        {error && (
          <p className="mt-4 flex items-center gap-1.5 text-sm font-medium text-destructive">
            <AlertCircle className="size-4" /> {error}
          </p>
        )}

        <div className="mt-6 flex items-center gap-4">
          <Button type="submit" variant="gradient" disabled={busy}>
            {busy ? <><Loader2 className="size-4 animate-spin" /> Updating…</> : <><KeyRound className="size-4" /> Update password</>}
          </Button>
          <SavedHint show={saved} />
        </div>
      </form>

      <div className="card-surface p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="flex items-center gap-2 font-display text-base font-semibold tracking-tight">
              <ShieldCheck className="size-4 text-primary" /> Two-factor authentication
            </h3>
            <p className="mt-0.5 text-sm text-muted-foreground">Add an extra layer of security at sign-in.</p>
          </div>
          <Switch checked={twoFA} onCheckedChange={setTwoFA} aria-label="Toggle two-factor authentication" />
        </div>
        <AnimatePresence>
          {twoFA && (
            <motion.p
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-3 overflow-hidden text-sm text-success"
            >
              Two-factor authentication is enabled for your account.
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      <div className="card-surface flex flex-wrap items-center justify-between gap-3 p-6">
        <div>
          <h3 className="font-display text-base font-semibold tracking-tight">Active sessions</h3>
          <p className="mt-0.5 text-sm text-muted-foreground">Sign out of all other devices.</p>
        </div>
        <Button variant="outline">
          <LogOut className="size-4" /> Sign out everywhere
        </Button>
      </div>
    </div>
  );
}

const channels = [
  { key: "email", label: "Email" },
  { key: "sms", label: "SMS" },
  { key: "whatsapp", label: "WhatsApp" },
] as const;

const events = [
  { key: "exams", label: "Exam reminders" },
  { key: "results", label: "Results published" },
  { key: "payments", label: "Payment dues" },
  { key: "notes", label: "New notes & resources" },
  { key: "announcements", label: "Class announcements" },
] as const;

type Matrix = Record<string, Record<string, boolean>>;

const defaultMatrix: Matrix = {
  exams: { email: true, sms: true, whatsapp: true },
  results: { email: true, sms: false, whatsapp: true },
  payments: { email: true, sms: true, whatsapp: false },
  notes: { email: true, sms: false, whatsapp: false },
  announcements: { email: false, sms: false, whatsapp: true },
};

function NotificationsTab() {
  const [matrix, setMatrix] = React.useState<Matrix>(defaultMatrix);
  const [saved, save] = useSaved();

  const toggle = (ev: string, ch: string) =>
    setMatrix((prev) => ({ ...prev, [ev]: { ...prev[ev], [ch]: !prev[ev][ch] } }));

  return (
    <div className="card-surface max-w-2xl p-6">
      <h3 className="font-display text-base font-semibold tracking-tight">Notification preferences</h3>
      <p className="mt-0.5 text-sm text-muted-foreground">Choose how you'd like to be notified.</p>

      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[460px] text-sm">
          <thead>
            <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted-foreground">
              <th className="py-3 pr-4 font-medium">Event</th>
              {channels.map((c) => (
                <th key={c.key} className="px-4 py-3 text-center font-medium">{c.label}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {events.map((ev) => (
              <tr key={ev.key}>
                <td className="py-3.5 pr-4 font-medium">{ev.label}</td>
                {channels.map((c) => (
                  <td key={c.key} className="px-4 py-3.5 text-center">
                    <div className="flex justify-center">
                      <Switch
                        checked={matrix[ev.key]?.[c.key] ?? false}
                        onCheckedChange={() => toggle(ev.key, c.key)}
                        aria-label={`${ev.label} via ${c.label}`}
                      />
                    </div>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-6 flex items-center gap-4 border-t border-border pt-5">
        <Button variant="gradient" onClick={save}>
          <Save className="size-4" /> Save preferences
        </Button>
        <SavedHint show={saved} />
      </div>
    </div>
  );
}

const themeOptions = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Laptop },
] as const;

function AppearanceTab() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);
  const [reducedMotion, setReducedMotion] = React.useState(false);
  React.useEffect(() => setMounted(true), []);

  return (
    <div className="grid max-w-2xl gap-6">
      <div className="card-surface p-6">
        <h3 className="font-display text-base font-semibold tracking-tight">Theme</h3>
        <p className="mt-0.5 text-sm text-muted-foreground">Choose how IICE Kalinga looks for you.</p>

        <div className="mt-5 grid grid-cols-3 gap-3">
          {themeOptions.map((opt) => {
            const active = mounted && theme === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => setTheme(opt.value)}
                className={cn(
                  "flex flex-col items-center gap-2 rounded-xl border p-4 text-sm font-medium transition-colors cursor-pointer",
                  active
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border text-muted-foreground hover:bg-accent hover:text-foreground",
                )}
                aria-pressed={active}
              >
                <opt.icon className="size-5" />
                {opt.label}
                {active && <span className="inline-flex items-center gap-1 text-xs text-primary"><Check className="size-3" /> Active</span>}
              </button>
            );
          })}
        </div>
      </div>

      <div className="card-surface flex items-start justify-between gap-4 p-6">
        <div>
          <h3 className="font-display text-base font-semibold tracking-tight">Reduce motion</h3>
          <p className="mt-0.5 text-sm text-muted-foreground">Minimise animations and transitions across the portal.</p>
        </div>
        <Switch checked={reducedMotion} onCheckedChange={setReducedMotion} aria-label="Toggle reduced motion" />
      </div>
    </div>
  );
}
