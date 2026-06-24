"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  Check,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  LogOut,
  Monitor,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { changePassword } from "@/lib/api/account";
import { cn } from "@/lib/utils";

const sessionsSeed = [
  { id: "s1", device: "Chrome · macOS", location: "Bhubaneswar, IN", ip: "10.0.4.2", last: "Active now", icon: Monitor, current: true },
  { id: "s2", device: "Safari · iPhone", location: "Bhubaneswar, IN", ip: "10.0.4.51", last: "2 hours ago", icon: Smartphone, current: false },
  { id: "s3", device: "Chrome · Windows", location: "Cuttack, IN", ip: "10.0.6.18", last: "Yesterday", icon: Monitor, current: false },
];

const strengthColors = ["bg-destructive", "bg-destructive", "bg-warning", "bg-info", "bg-success"];
const strengthLabels = ["Too short", "Weak", "Fair", "Good", "Strong"];
function scorePassword(pw: string) {
  let s = 0;
  if (pw.length >= 8) s++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) s++;
  if (/\d/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw)) s++;
  return pw.length === 0 ? 0 : s;
}

export function SecurityManager() {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="space-y-6">
        <TwoFactorCard />
        <PasswordCard />
      </div>
      <SessionsCard />
    </div>
  );
}

function TwoFactorCard() {
  const [status, setStatus] = React.useState<"off" | "loading" | "setup" | "on">("off");
  const [setup, setSetup] = React.useState<{ secret: string; qr: string } | null>(null);
  const [code, setCode] = React.useState("");
  const [copied, setCopied] = React.useState(false);
  const [error, setError] = React.useState("");
  const [verifying, setVerifying] = React.useState(false);

  const activate = async () => {
    if (!setup || code.length !== 6) return;
    setVerifying(true);
    setError("");
    try {
      const res = await fetch("/api/admin/2fa/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ secret: setup.secret, code }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "Verification failed.");
        setVerifying(false);
        return;
      }
      setStatus("on");
      setSetup(null);
      setCode("");
    } catch {
      setError("Network error. Please try again.");
    }
    setVerifying(false);
  };

  const begin = async () => {
    setStatus("loading");
    try {
      const res = await fetch("/api/admin/2fa/setup");
      const data = await res.json();
      if (!res.ok) return setStatus("off");
      setSetup({ secret: data.secret, qr: data.qr });
      setStatus("setup");
    } catch {
      setStatus("off");
    }
  };

  const copySecret = () => {
    if (setup) navigator.clipboard?.writeText(setup.secret);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="card-surface p-6">
      <div className="flex items-start gap-3">
        <span className={cn("inline-flex size-11 items-center justify-center rounded-xl", status === "on" ? "bg-success/12 text-success" : "bg-primary/10 text-primary")}>
          <ShieldCheck className="size-5" />
        </span>
        <div className="flex-1">
          <h3 className="font-display text-base font-semibold tracking-tight">Two-factor authentication</h3>
          <p className="mt-0.5 text-sm text-muted-foreground">Add an extra layer of security with an authenticator app.</p>
        </div>
        {status === "on" && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-success/12 px-2.5 py-0.5 text-xs font-semibold text-success">
            <Check className="size-3.5" /> On
          </span>
        )}
      </div>

      <AnimatePresence mode="wait">
        {status === "setup" && setup ? (
          <motion.div key="setup" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="mt-5 overflow-hidden">
            <div className="rounded-xl border border-border bg-background/50 p-4">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <div className="mx-auto size-32 shrink-0 rounded-lg bg-white p-2 sm:mx-0" dangerouslySetInnerHTML={{ __html: setup.qr }} />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">Scan with Google Authenticator, Authy, or 1Password.</p>
                  <p className="mt-2 text-xs text-muted-foreground">Or enter this setup key manually:</p>
                  <button onClick={copySecret} className="mt-1 flex items-center gap-2 rounded-lg border border-border bg-card px-2.5 py-1.5 font-mono text-xs font-medium transition-colors hover:border-primary/40 cursor-pointer">
                    {setup.secret}
                    {copied ? <Check className="size-3.5 text-success" /> : <Copy className="size-3.5 text-muted-foreground" />}
                  </button>
                </div>
              </div>
              <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-end">
                <div className="flex-1 space-y-2">
                  <Label htmlFor="totp">Enter the 6-digit code</Label>
                  <Input id="totp" inputMode="numeric" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} placeholder="123456" className="font-mono tracking-[0.3em]" />
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={() => { setStatus("off"); setSetup(null); setCode(""); setError(""); }}>Cancel</Button>
                  <Button variant="gradient" disabled={code.length !== 6 || verifying} onClick={activate}>
                    {verifying ? <><Loader2 className="size-4 animate-spin" /> Verifying…</> : "Activate"}
                  </Button>
                </div>
              </div>
              {error && (
                <p className="mt-3 flex items-center gap-1.5 text-sm font-medium text-destructive">
                  <AlertCircle className="size-4 shrink-0" /> {error}
                </p>
              )}
            </div>
          </motion.div>
        ) : status === "on" ? (
          <motion.div key="on" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-5 flex items-center justify-between rounded-xl border border-success/30 bg-success/10 px-4 py-3">
            <p className="text-sm font-medium text-success">Two-factor is active on your account.</p>
            <Button variant="outline" size="sm" className="text-destructive hover:text-destructive" onClick={() => setStatus("off")}>Disable</Button>
          </motion.div>
        ) : (
          <motion.div key="off" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-5">
            <Button variant="gradient" onClick={begin} disabled={status === "loading"}>
              {status === "loading" ? <><Loader2 className="size-4 animate-spin" /> Generating…</> : <><ShieldCheck className="size-4" /> Enable two-factor</>}
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function PasswordCard() {
  const [form, setForm] = React.useState({ current: "", next: "", confirm: "" });
  const [show, setShow] = React.useState(false);
  const [status, setStatus] = React.useState<"idle" | "submitting" | "saved" | "error">("idle");
  const [msg, setMsg] = React.useState("");
  const score = scorePassword(form.next);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.current || form.next.length < 8) {
      setStatus("error");
      setMsg("Enter your current password and a new one (8+ characters).");
      return;
    }
    if (form.next !== form.confirm) {
      setStatus("error");
      setMsg("New passwords don't match.");
      return;
    }
    setStatus("submitting");
    const res = await changePassword(form.current, form.next);
    if (!res.ok) {
      setStatus("error");
      setMsg(res.message);
      return;
    }
    setStatus("saved");
    setMsg(res.message);
    setForm({ current: "", next: "", confirm: "" });
    setTimeout(() => setStatus("idle"), 2800);
  };

  return (
    <form onSubmit={submit} className="card-surface p-6">
      <div className="flex items-center gap-3">
        <span className="inline-flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <KeyRound className="size-5" />
        </span>
        <div>
          <h3 className="font-display text-base font-semibold tracking-tight">Password</h3>
          <p className="mt-0.5 text-sm text-muted-foreground">Use a strong, unique password.</p>
        </div>
      </div>

      <div className="mt-5 space-y-4">
        <div className="space-y-2">
          <Label htmlFor="cur-pw">Current password</Label>
          <Input id="cur-pw" type="password" value={form.current} onChange={(e) => setForm({ ...form, current: e.target.value })} autoComplete="current-password" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="new-pw">New password</Label>
          <div className="relative">
            <Input id="new-pw" type={show ? "text" : "password"} value={form.next} onChange={(e) => setForm({ ...form, next: e.target.value })} autoComplete="new-password" className="pr-11" />
            <button type="button" aria-label={show ? "Hide" : "Show"} onClick={() => setShow((s) => !s)} className="absolute right-2 top-1/2 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground hover:text-foreground cursor-pointer">
              {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
          {form.next && (
            <div className="space-y-1.5 pt-1">
              <div className="flex gap-1">
                {[0, 1, 2, 3].map((i) => (
                  <span key={i} className={cn("h-1 flex-1 rounded-full transition-colors", i < score ? strengthColors[score] : "bg-muted")} />
                ))}
              </div>
              <p className="text-xs text-muted-foreground">{strengthLabels[score]}</p>
            </div>
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="conf-pw">Confirm new password</Label>
          <Input id="conf-pw" type="password" value={form.confirm} onChange={(e) => setForm({ ...form, confirm: e.target.value })} autoComplete="new-password" />
        </div>
      </div>

      <div className="mt-5 flex items-center gap-3">
        <Button type="submit" variant="gradient" disabled={status === "submitting"}>
          {status === "submitting" ? <><Loader2 className="size-4 animate-spin" /> Updating…</> : "Update password"}
        </Button>
        {status === "saved" && <span className="inline-flex items-center gap-1.5 text-sm font-medium text-success"><Check className="size-4" /> {msg}</span>}
        {status === "error" && <span className="text-sm font-medium text-destructive">{msg}</span>}
      </div>
    </form>
  );
}

function SessionsCard() {
  const [sessions, setSessions] = React.useState(sessionsSeed);

  return (
    <div className="card-surface p-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-display text-base font-semibold tracking-tight">Active sessions</h3>
          <p className="mt-0.5 text-sm text-muted-foreground">Devices currently signed in.</p>
        </div>
        {sessions.length > 1 && (
          <Button variant="outline" size="sm" onClick={() => setSessions((s) => s.filter((x) => x.current))}>
            <LogOut className="size-4" /> Sign out all
          </Button>
        )}
      </div>

      <ul className="mt-5 space-y-3">
        {sessions.map((s) => (
          <li key={s.id} className="flex items-center gap-3.5 rounded-xl border border-border bg-background/50 p-3.5">
            <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted text-muted-foreground">
              <s.icon className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-2 text-sm font-medium">
                {s.device}
                {s.current && <span className="rounded-full bg-success/12 px-1.5 py-0.5 text-[0.65rem] font-semibold text-success">This device</span>}
              </p>
              <p className="truncate text-xs text-muted-foreground">{s.location} · {s.ip} · {s.last}</p>
            </div>
            {!s.current && (
              <button onClick={() => setSessions((prev) => prev.filter((x) => x.id !== s.id))} className="text-xs font-medium text-muted-foreground transition-colors hover:text-destructive cursor-pointer">
                Sign out
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
