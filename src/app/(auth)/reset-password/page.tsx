"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, ArrowRight, BadgeCheck, Loader2, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function ResetForm() {
  const token = useSearchParams().get("token") || "";
  const [pw, setPw] = React.useState({ next: "", confirm: "" });
  const [status, setStatus] = React.useState<"idle" | "submitting" | "ok" | "error">("idle");
  const [msg, setMsg] = React.useState("");

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pw.next.length < 8) {
      setStatus("error");
      setMsg("Password must be at least 8 characters.");
      return;
    }
    if (pw.next !== pw.confirm) {
      setStatus("error");
      setMsg("Passwords do not match.");
      return;
    }
    setStatus("submitting");
    setMsg("");
    try {
      const res = await fetch("/api/auth/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password: pw.next }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus("error");
        setMsg(data.message || "Something went wrong.");
        return;
      }
      setStatus("ok");
      setMsg(data.message);
    } catch {
      setStatus("error");
      setMsg("Network error. Please try again.");
    }
  };

  if (!token) {
    return (
      <div className="flex flex-col items-center gap-5 text-center">
        <span className="inline-flex size-16 items-center justify-center rounded-2xl bg-destructive/12 text-destructive">
          <AlertCircle className="size-8" />
        </span>
        <div>
          <h1 className="font-display text-2xl font-bold">Invalid reset link</h1>
          <p className="mt-2 max-w-sm text-muted-foreground">This link is missing its token. Request a new password reset to continue.</p>
        </div>
        <Button asChild variant="gradient">
          <Link href="/forgot-password">Request a new link</Link>
        </Button>
      </div>
    );
  }

  if (status === "ok") {
    return (
      <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center gap-5 text-center">
        <span className="inline-flex size-16 items-center justify-center rounded-2xl bg-success/12 text-success">
          <BadgeCheck className="size-8" />
        </span>
        <div>
          <h1 className="font-display text-2xl font-bold">Password reset</h1>
          <p className="mt-2 max-w-sm text-muted-foreground">{msg}</p>
        </div>
        <Button asChild variant="gradient">
          <Link href="/login">Sign in</Link>
        </Button>
      </motion.div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold tracking-tight">Set a new password</h1>
        <p className="mt-2 text-muted-foreground">Choose a strong password you don't reuse elsewhere.</p>
      </div>
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="new-pw">New password</Label>
          <Input id="new-pw" type="password" value={pw.next} autoComplete="new-password" placeholder="At least 8 characters" onChange={(e) => setPw({ ...pw, next: e.target.value })} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="confirm-pw">Confirm password</Label>
          <Input id="confirm-pw" type="password" value={pw.confirm} autoComplete="new-password" placeholder="Re-enter new password" onChange={(e) => setPw({ ...pw, confirm: e.target.value })} />
        </div>
        <AnimatePresence>
          {status === "error" && (
            <motion.div
              role="alert"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="flex items-center gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
            >
              <AlertCircle className="size-4 shrink-0" /> {msg}
            </motion.div>
          )}
        </AnimatePresence>
        <Button type="submit" variant="gradient" size="lg" disabled={status === "submitting"} className="w-full">
          {status === "submitting" ? (
            <>
              <Loader2 className="size-4 animate-spin" /> Resetting…
            </>
          ) : (
            <>
              <Lock className="size-4" /> Reset password <ArrowRight className="size-4" />
            </>
          )}
        </Button>
      </form>
      <p className="mt-8 text-center text-sm text-muted-foreground">
        Remembered it?{" "}
        <Link href="/login" className="font-semibold text-primary hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <React.Suspense fallback={null}>
      <ResetForm />
    </React.Suspense>
  );
}
