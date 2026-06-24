"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, CheckCheck, Clock, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { batches, roster } from "@/data/faculty";
import { initials, cn } from "@/lib/utils";

type Status = "present" | "absent" | "late";

const options: { key: Status; label: string; icon: React.ComponentType<{ className?: string }>; active: string }[] = [
  { key: "present", label: "Present", icon: Check, active: "bg-success text-white" },
  { key: "late", label: "Late", icon: Clock, active: "bg-warning text-white" },
  { key: "absent", label: "Absent", icon: X, active: "bg-destructive text-white" },
];

export function AttendanceMarker() {
  const [batch, setBatch] = React.useState(batches[0].id);
  const [status, setStatus] = React.useState<Record<string, Status>>(() =>
    Object.fromEntries(roster.map((s) => [s.id, "present" as Status])),
  );
  const [saved, setSaved] = React.useState(false);

  const current = React.useMemo(() => roster.filter((s) => s.batchId === batch), [batch]);

  const counts = React.useMemo(() => {
    const c = { present: 0, absent: 0, late: 0 };
    current.forEach((s) => (c[status[s.id]] += 1));
    return c;
  }, [current, status]);

  const set = (id: string, s: Status) => {
    setStatus((prev) => ({ ...prev, [id]: s }));
    setSaved(false);
  };
  const markAll = () => {
    setStatus((prev) => ({ ...prev, ...Object.fromEntries(current.map((s) => [s.id, "present" as Status])) }));
    setSaved(false);
  };
  const save = () => {
    setSaved(true);
    window.setTimeout(() => setSaved(false), 4000);
  };

  return (
    <div className="space-y-5">
      {/* Batch + summary */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {batches.map((b) => {
            const active = batch === b.id;
            return (
              <button
                key={b.id}
                type="button"
                onClick={() => setBatch(b.id)}
                className={cn(
                  "relative rounded-full px-4 py-2 text-sm font-medium transition-colors cursor-pointer",
                  active ? "text-white" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {active && (
                  <motion.span layoutId="batch-pill" className="absolute inset-0 -z-10 rounded-full bg-gradient-brand" transition={{ type: "spring", stiffness: 380, damping: 32 }} />
                )}
                {b.label}
              </button>
            );
          })}
        </div>
        <div className="flex items-center gap-2 text-sm">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-success/12 px-2.5 py-1 font-medium text-success">
            {counts.present} present
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-warning/12 px-2.5 py-1 font-medium text-warning">
            {counts.late} late
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-destructive/12 px-2.5 py-1 font-medium text-destructive">
            {counts.absent} absent
          </span>
        </div>
      </div>

      <div className="card-surface overflow-hidden">
        <div className="flex items-center justify-between border-b border-border p-4">
          <p className="text-sm font-medium">
            {current.length} students · <span className="text-muted-foreground">Tue, 19 Jun 2026</span>
          </p>
          <Button variant="outline" size="sm" onClick={markAll}>
            <CheckCheck className="size-4" /> Mark all present
          </Button>
        </div>

        <ul className="divide-y divide-border">
          {current.map((s) => (
            <li key={s.id} className="flex items-center gap-3 px-4 py-3">
              <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-gradient-brand text-xs font-semibold text-white">
                {initials(s.name)}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{s.name}</p>
                <p className="font-mono text-xs text-muted-foreground">{s.roll}</p>
              </div>
              <div className="flex items-center gap-1 rounded-xl border border-border bg-background/50 p-1">
                {options.map((o) => {
                  const active = status[s.id] === o.key;
                  return (
                    <button
                      key={o.key}
                      type="button"
                      onClick={() => set(s.id, o.key)}
                      aria-label={`${s.name}: ${o.label}`}
                      aria-pressed={active}
                      title={o.label}
                      className={cn(
                        "inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors cursor-pointer",
                        active ? o.active : "hover:bg-accent",
                      )}
                    >
                      <o.icon className="size-4" />
                    </button>
                  );
                })}
              </div>
            </li>
          ))}
        </ul>

        <div className="flex items-center justify-between gap-4 border-t border-border p-4">
          <AnimatePresence mode="wait">
            {saved ? (
              <motion.p
                key="saved"
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-success"
              >
                <Check className="size-4" /> Attendance saved for {current.length} students
              </motion.p>
            ) : (
              <motion.p key="hint" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-sm text-muted-foreground">
                Tap a status for each student, then save.
              </motion.p>
            )}
          </AnimatePresence>
          <Button variant="gradient" onClick={save}>
            Save attendance
          </Button>
        </div>
      </div>
    </div>
  );
}
