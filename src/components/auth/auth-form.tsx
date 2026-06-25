"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, ArrowRight, Eye, EyeOff, Loader2, MailCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

type Mode = "login" | "register";
type Errors = Record<string, string>;

const strengthLabels = ["Too short", "Weak", "Fair", "Good", "Strong"];
const strengthColors = [
  "bg-destructive",
  "bg-destructive",
  "bg-warning",
  "bg-info",
  "bg-success",
];

function scorePassword(pw: string) {
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  return pw.length === 0 ? 0 : score;
}

export function AuthForm({ mode }: { mode: Mode }) {
  const isLogin = mode === "login";
  const [form, setForm] = React.useState({
    name: "",
    email: "",
    phone: "",
    password: "",
  });
  const [show, setShow] = React.useState(false);
  const [keepSignedIn, setKeepSignedIn] = React.useState(false);
  const [errors, setErrors] = React.useState<Errors>({});
  const [status, setStatus] = React.useState<"idle" | "submitting" | "ok" | "error">("idle");
  const [serverMsg, setServerMsg] = React.useState("");
  const router = useRouter();

  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("submitting");
    setErrors({});
    setServerMsg("");
    const endpoint = isLogin ? "/api/auth/login" : "/api/auth/register";
    const payload = isLogin
      ? { email: form.email, password: form.password, remember: keepSignedIn }
      : form;
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus("error");
        if (data.errors) setErrors(data.errors);
        setServerMsg(data.message || "Something went wrong.");
        return;
      }
      if (isLogin) {
        // Return to the page the user was sent here from (?next=), if it's a safe
        // same-origin path; otherwise fall back to the role's home. Middleware
        // re-checks role access on arrival, so this can't escalate privileges.
        const next = new URLSearchParams(window.location.search).get("next");
        const safeNext = next && next.startsWith("/") && !next.startsWith("//") ? next : null;
        router.push(safeNext || data.redirect || "/");
        return;
      }
      setServerMsg(data.message);
      setStatus("ok");
    } catch {
      setStatus("error");
      setServerMsg("Network error. Please try again.");
    }
  };

  if (status === "ok" && !isLogin) {
    return (
      <SuccessState
        icon={<MailCheck className="size-8" />}
        title="Verify your email"
        body={serverMsg}
      />
    );
  }

  const pwScore = scorePassword(form.password);

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      {!isLogin && (
        <div className="space-y-2">
          <Label htmlFor="name">Full name</Label>
          <Input
            id="name"
            value={form.name}
            autoComplete="name"
            placeholder="Your name"
            onChange={(e) => set("name", e.target.value)}
            aria-invalid={!!errors.name}
          />
          <FieldError msg={errors.name} />
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          inputMode="email"
          value={form.email}
          autoComplete="email"
          placeholder="you@email.com"
          onChange={(e) => set("email", e.target.value)}
          aria-invalid={!!errors.email}
        />
        <FieldError msg={errors.email} />
      </div>

      {!isLogin && (
        <div className="space-y-2">
          <Label htmlFor="phone">Phone</Label>
          <Input
            id="phone"
            type="tel"
            inputMode="tel"
            value={form.phone}
            autoComplete="tel"
            placeholder="10-digit mobile number"
            onChange={(e) => set("phone", e.target.value)}
            aria-invalid={!!errors.phone}
          />
          <FieldError msg={errors.phone} />
        </div>
      )}

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="password">Password</Label>
          {isLogin && (
            <Link href="/forgot-password" className="text-xs font-medium text-primary hover:underline">
              Forgot password?
            </Link>
          )}
        </div>
        <div className="relative">
          <Input
            id="password"
            type={show ? "text" : "password"}
            value={form.password}
            autoComplete={isLogin ? "current-password" : "new-password"}
            placeholder={isLogin ? "Enter your password" : "Create a password"}
            onChange={(e) => set("password", e.target.value)}
            aria-invalid={!!errors.password}
            className="pr-11"
          />
          <button
            type="button"
            aria-label={show ? "Hide password" : "Show password"}
            onClick={() => setShow((s) => !s)}
            className="absolute right-2 top-1/2 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:text-foreground cursor-pointer"
          >
            {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        </div>
        <FieldError msg={errors.password} />
        {!isLogin && form.password.length > 0 && (
          <div className="space-y-1.5 pt-1">
            <div className="flex gap-1">
              {[0, 1, 2, 3].map((i) => (
                <span
                  key={i}
                  className={cn(
                    "h-1 flex-1 rounded-full transition-colors",
                    i < pwScore ? strengthColors[pwScore] : "bg-muted",
                  )}
                />
              ))}
            </div>
            <p className="text-xs text-muted-foreground">{strengthLabels[pwScore]}</p>
          </div>
        )}
      </div>

      {isLogin && (
        <label className="flex cursor-pointer items-center gap-2 text-sm text-muted-foreground">
          <input
            type="checkbox"
            checked={keepSignedIn}
            onChange={(e) => setKeepSignedIn(e.target.checked)}
            className="size-4 rounded border-input text-primary accent-primary"
          />
          Keep me signed in
        </label>
      )}

      <AnimatePresence>
        {status === "error" && serverMsg && (
          <motion.div
            role="alert"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="flex items-center gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
          >
            <AlertCircle className="size-4 shrink-0" /> {serverMsg}
          </motion.div>
        )}
      </AnimatePresence>

      <Button type="submit" variant="gradient" size="lg" disabled={status === "submitting"} className="w-full">
        {status === "submitting" ? (
          <>
            <Loader2 className="size-4 animate-spin" /> Please wait…
          </>
        ) : (
          <>
            {isLogin ? "Sign in" : "Create account"} <ArrowRight className="size-4" />
          </>
        )}
      </Button>

      {isLogin && (
        <p className="rounded-xl border border-border bg-muted/40 px-4 py-3 text-center text-xs text-muted-foreground">
          Demo login — <span className="font-mono text-foreground">student@iice.dev</span> /{" "}
          <span className="font-mono text-foreground">demo1234</span>
        </p>
      )}
    </form>
  );
}

function FieldError({ msg }: { msg?: string }) {
  return (
    <AnimatePresence>
      {msg && (
        <motion.p
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          className="flex items-center gap-1.5 text-xs font-medium text-destructive"
        >
          <AlertCircle className="size-3.5" /> {msg}
        </motion.p>
      )}
    </AnimatePresence>
  );
}

function SuccessState({
  icon,
  title,
  body,
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col items-center gap-5 text-center"
    >
      <motion.span
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 18, delay: 0.1 }}
        className="inline-flex size-16 items-center justify-center rounded-2xl bg-success/12 text-success"
      >
        {icon}
      </motion.span>
      <div>
        <h3 className="font-display text-2xl font-bold">{title}</h3>
        <p className="mt-2 max-w-sm text-muted-foreground">{body}</p>
      </div>
      <div className="flex gap-3">
        <Button asChild variant="gradient">
          <Link href="/courses">Explore courses</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/">Back home</Link>
        </Button>
      </div>
    </motion.div>
  );
}
