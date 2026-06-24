"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { AlertCircle, BadgeCheck, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

function VerifyEmail() {
  const token = useSearchParams().get("token") || "";
  const [status, setStatus] = React.useState<"verifying" | "ok" | "error">("verifying");
  const [msg, setMsg] = React.useState("");

  React.useEffect(() => {
    if (!token) {
      setStatus("error");
      setMsg("This verification link is missing its token.");
      return;
    }
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/auth/verify-email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token }),
        });
        const data = await res.json();
        if (!active) return;
        if (!res.ok) {
          setStatus("error");
          setMsg(data.message || "Verification failed.");
        } else {
          setStatus("ok");
          setMsg(data.message);
        }
      } catch {
        if (!active) return;
        setStatus("error");
        setMsg("Network error. Please try again.");
      }
    })();
    return () => {
      active = false;
    };
  }, [token]);

  if (status === "verifying") {
    return (
      <div className="flex flex-col items-center gap-5 text-center">
        <span className="inline-flex size-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <Loader2 className="size-8 animate-spin" />
        </span>
        <div>
          <h1 className="font-display text-2xl font-bold">Verifying your email…</h1>
          <p className="mt-2 text-muted-foreground">This will only take a moment.</p>
        </div>
      </div>
    );
  }

  const error = status === "error";
  return (
    <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center gap-5 text-center">
      <span className={`inline-flex size-16 items-center justify-center rounded-2xl ${error ? "bg-destructive/12 text-destructive" : "bg-success/12 text-success"}`}>
        {error ? <AlertCircle className="size-8" /> : <BadgeCheck className="size-8" />}
      </span>
      <div>
        <h1 className="font-display text-2xl font-bold">{error ? "Verification failed" : "Email verified"}</h1>
        <p className="mt-2 max-w-sm text-muted-foreground">{msg}</p>
      </div>
      <div className="flex gap-3">
        {error && (
          <Button asChild variant="outline">
            <Link href="/register">Create account</Link>
          </Button>
        )}
        <Button asChild variant="gradient">
          <Link href="/login">{error ? "Back to sign in" : "Continue to sign in"}</Link>
        </Button>
      </div>
    </motion.div>
  );
}

export default function VerifyEmailPage() {
  return (
    <React.Suspense fallback={null}>
      <VerifyEmail />
    </React.Suspense>
  );
}
