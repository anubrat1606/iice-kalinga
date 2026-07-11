"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { Loader2, Search, Users } from "lucide-react";
import { Input } from "@/components/ui/input";
import { batches as demoBatches, roster as demoRoster } from "@/data/faculty";
import { initials, cn } from "@/lib/utils";

interface RealRosterRow {
  id: string;
  name: string;
  roll: string;
  batchId: string;
  batchLabel: string;
  attendance: number;
  avgScore: number;
}

function pctTone(v: number) {
  if (v >= 90) return "text-success";
  if (v >= 75) return "text-warning";
  return "text-destructive";
}

function scoreBadge(v: number) {
  if (v >= 85) return "bg-success/12 text-success";
  if (v >= 70) return "bg-info/12 text-info";
  if (v >= 60) return "bg-warning/15 text-warning";
  return "bg-destructive/12 text-destructive";
}

export function FacultyStudents() {
  const [batch, setBatch] = React.useState("all");
  const [query, setQuery] = React.useState("");
  const [loading, setLoading] = React.useState(true);
  const [real, setReal] = React.useState<{ roster: RealRosterRow[]; batches: { id: string; label: string }[] } | null>(null);

  React.useEffect(() => {
    let active = true;
    fetch("/api/faculty/students", { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        if (active && data.ok) setReal({ roster: data.roster, batches: data.batches });
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const usingReal = !!real;
  const roster = real?.roster ?? demoRoster.map((r) => ({ ...r, batchLabel: demoBatches.find((b) => b.id === r.batchId)?.label ?? r.batchId }));
  const filterOptions = [{ id: "all", label: "All batches" }, ...(real?.batches ?? demoBatches)];

  const filtered = roster.filter((s) => {
    const inBatch = batch === "all" || s.batchId === batch;
    const q = query.trim().toLowerCase();
    const match = !q || s.name.toLowerCase().includes(q) || s.roll.toLowerCase().includes(q);
    return inBatch && match;
  });

  const avgAttendance = filtered.length
    ? Math.round(filtered.reduce((s, r) => s + r.attendance, 0) / filtered.length)
    : 0;
  const avgScore = filtered.length
    ? Math.round(filtered.reduce((s, r) => s + r.avgScore, 0) / filtered.length)
    : 0;

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16 text-muted-foreground">
        <Loader2 className="size-5 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-3 gap-4">
        <Stat label="Students" value={String(filtered.length)} />
        <Stat label="Avg. attendance" value={`${avgAttendance}%`} />
        <Stat label="Avg. score" value={`${avgScore}%`} />
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {filterOptions.map((f) => {
            const active = batch === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setBatch(f.id)}
                className={cn(
                  "relative rounded-full px-4 py-2 text-sm font-medium transition-colors cursor-pointer",
                  active ? "text-white" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {active && (
                  <motion.span layoutId="fac-students-pill" className="absolute inset-0 -z-10 rounded-full bg-gradient-brand" transition={{ type: "spring", stiffness: 380, damping: 32 }} />
                )}
                {f.label}
              </button>
            );
          })}
        </div>
        <div className="relative lg:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name or roll no."
            className="pl-9"
          />
        </div>
      </div>

      {usingReal && !roster.length ? (
        <div className="card-surface flex flex-col items-center gap-2 py-14 text-center text-muted-foreground">
          <Users className="size-7" />
          <p className="text-sm">No students enrolled in your courses yet.</p>
        </div>
      ) : (
        <div className="card-surface overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[620px] text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
                  <th className="px-5 py-3 font-medium">Student</th>
                  <th className="px-5 py-3 font-medium">Batch</th>
                  <th className="px-5 py-3 text-right font-medium">Attendance</th>
                  <th className="px-5 py-3 text-right font-medium">Avg. score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((s) => (
                  <tr key={s.id} className="transition-colors hover:bg-accent/40">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-gradient-brand text-xs font-semibold text-white">
                          {initials(s.name)}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-medium">{s.name}</p>
                          <p className="font-mono text-xs text-muted-foreground">{s.roll}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-muted-foreground">{s.batchLabel}</td>
                    <td className={cn("px-5 py-3 text-right font-semibold tabular-nums", pctTone(s.attendance))}>{s.attendance}%</td>
                    <td className="px-5 py-3 text-right">
                      <span className={cn("inline-flex rounded-md px-2 py-0.5 text-xs font-semibold tabular-nums", scoreBadge(s.avgScore))}>
                        {s.avgScore}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {!filtered.length && (
            <div className="flex flex-col items-center gap-2 py-14 text-center text-muted-foreground">
              <Users className="size-7" />
              <p className="text-sm">No students match your search.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="card-surface p-5">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-1 font-display text-2xl font-bold tracking-tight tabular-nums">{value}</p>
    </div>
  );
}
