"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { Search, Users } from "lucide-react";
import { Input } from "@/components/ui/input";
import { batches, roster } from "@/data/faculty";
import { initials, cn } from "@/lib/utils";

const filters = [{ id: "all", label: "All batches" }, ...batches.map((b) => ({ id: b.id, label: b.label }))];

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

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-3 gap-4">
        <Stat label="Students" value={String(filtered.length)} />
        <Stat label="Avg. attendance" value={`${avgAttendance}%`} />
        <Stat label="Avg. score" value={`${avgScore}%`} />
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {filters.map((f) => {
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
              {filtered.map((s) => {
                const batchLabel = batches.find((b) => b.id === s.batchId)?.label ?? s.batchId;
                return (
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
                    <td className="px-5 py-3 text-muted-foreground">{batchLabel}</td>
                    <td className={cn("px-5 py-3 text-right font-semibold tabular-nums", pctTone(s.attendance))}>{s.attendance}%</td>
                    <td className="px-5 py-3 text-right">
                      <span className={cn("inline-flex rounded-md px-2 py-0.5 text-xs font-semibold tabular-nums", scoreBadge(s.avgScore))}>
                        {s.avgScore}%
                      </span>
                    </td>
                  </tr>
                );
              })}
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
