"use client";

import * as React from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  BadgeCheck,
  CalendarDays,
  GraduationCap,
  Loader2,
  ScanLine,
  Search,
  ShieldX,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import type { Certificate } from "@/data/certificates";

type State =
  | { status: "idle" | "loading" }
  | { status: "found"; cert: Certificate }
  | { status: "not_found" }
  | { status: "error"; message: string };

export function CertificateVerifier() {
  const [number, setNumber] = React.useState("");
  const [state, setState] = React.useState<State>({ status: "idle" });

  const verify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!number.trim()) return;
    setState({ status: "loading" });
    try {
      const res = await fetch(`/api/verify-certificate?number=${encodeURIComponent(number)}`);
      const data = await res.json();
      if (!res.ok) {
        setState({ status: "error", message: data.message || "Verification failed." });
        return;
      }
      if (data.found) setState({ status: "found", cert: data.certificate });
      else setState({ status: "not_found" });
    } catch {
      setState({ status: "error", message: "Network error. Please try again." });
    }
  };

  return (
    <div className="mx-auto max-w-xl">
      <form onSubmit={verify} className="card-surface rounded-3xl p-6 sm:p-8">
        <div className="flex items-center gap-3">
          <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-gradient-brand text-white shadow-glow-sm">
            <ScanLine className="size-6" />
          </span>
          <div>
            <h2 className="font-display text-lg font-semibold">Verify a certificate</h2>
            <p className="text-sm text-muted-foreground">
              Enter the certificate number printed on the document.
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={number}
              onChange={(e) => setNumber(e.target.value)}
              placeholder="e.g. IICE-2025-FSWD-00184"
              aria-label="Certificate number"
              className="pl-10 font-mono uppercase tracking-wide"
            />
          </div>
          <Button type="submit" variant="gradient" size="lg" disabled={state.status === "loading"}>
            {state.status === "loading" ? (
              <>
                <Loader2 className="size-4 animate-spin" /> Verifying
              </>
            ) : (
              "Verify"
            )}
          </Button>
        </div>

        <p className="mt-3 text-xs text-muted-foreground">
          Try a sample:{" "}
          <button
            type="button"
            onClick={() => setNumber("IICE-2025-FSWD-00184")}
            className="font-mono text-primary underline-offset-2 hover:underline cursor-pointer"
          >
            IICE-2025-FSWD-00184
          </button>
        </p>
      </form>

      <AnimatePresence mode="wait">
        {state.status === "found" && (
          <ResultCard key="found" cert={state.cert} />
        )}
        {state.status === "not_found" && (
          <motion.div
            key="nf"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="mt-5 flex items-center gap-3 rounded-2xl border border-destructive/30 bg-destructive/10 p-5 text-destructive"
          >
            <ShieldX className="size-6 shrink-0" />
            <div>
              <p className="font-semibold">No matching certificate</p>
              <p className="text-sm text-destructive/80">
                Double-check the number, or contact us if you believe this is an error.
              </p>
            </div>
          </motion.div>
        )}
        {state.status === "error" && (
          <motion.p
            key="err"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="mt-5 text-center text-sm text-destructive"
          >
            {state.message}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

function ResultCard({ cert }: { cert: Certificate }) {
  const revoked = cert.status === "revoked";
  const rows = [
    { icon: User, label: "Student", value: cert.studentName },
    { icon: GraduationCap, label: "Course", value: cert.course },
    {
      icon: CalendarDays,
      label: "Completed",
      value: new Date(cert.completionDate).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      }),
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 16, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="card-surface mt-5 overflow-hidden rounded-3xl"
    >
      <div
        className={`flex items-center gap-3 px-6 py-4 ${revoked ? "bg-destructive/10" : "bg-success/10"}`}
      >
        <span
          className={`inline-flex size-10 items-center justify-center rounded-xl text-white ${revoked ? "bg-destructive" : "bg-success"}`}
        >
          {revoked ? <ShieldX className="size-5" /> : <BadgeCheck className="size-5" />}
        </span>
        <div>
          <p className={`font-semibold ${revoked ? "text-destructive" : "text-success"}`}>
            {revoked ? "Certificate Revoked" : "Verified & Authentic"}
          </p>
          <p className="font-mono text-xs text-muted-foreground">{cert.number}</p>
        </div>
        <Badge variant={revoked ? "destructive" : "success"} className="ml-auto">
          Grade {cert.grade}
        </Badge>
      </div>
      <div className="divide-y divide-border">
        {rows.map((r) => (
          <div key={r.label} className="flex items-center gap-3 px-6 py-4">
            <r.icon className="size-4 text-muted-foreground" />
            <span className="w-24 text-sm text-muted-foreground">{r.label}</span>
            <span className="font-medium">{r.value}</span>
          </div>
        ))}
      </div>
      <div className="border-t border-border p-4">
        <Button asChild variant="gradient" className="w-full">
          <Link href={`/certificate/${encodeURIComponent(cert.number)}`}>
            <BadgeCheck className="size-4" /> View full certificate
          </Link>
        </Button>
      </div>
    </motion.div>
  );
}
