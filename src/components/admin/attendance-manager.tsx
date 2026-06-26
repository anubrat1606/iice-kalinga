"use client";

import * as React from "react";
import { ClipboardCheck, TriangleAlert, Users } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { AttendanceMarker } from "@/components/faculty/attendance-marker";
import { getBatch } from "@/data/programs";
import { initials, cn } from "@/lib/utils";

interface SummaryRow {
  studentId: string;
  name: string;
  course: string;
  batch: string;
  total: number;
  present: number;
  late: number;
  absent: number;
  pct: number;
}

const MIN = 75;

function pctTone(p: number) {
  if (p >= 90) return "text-success";
  if (p >= MIN) return "text-warning";
  return "text-destructive";
}

export function AttendanceManager() {
  return (
    <Tabs defaultValue="mark" className="space-y-6">
      <TabsList className="w-full max-w-md">
        <TabsTrigger value="mark" className="flex-1">Mark / Override</TabsTrigger>
        <TabsTrigger value="overview" className="flex-1">Overview</TabsTrigger>
      </TabsList>
      <TabsContent value="mark"><AttendanceMarker /></TabsContent>
      <TabsContent value="overview"><Overview /></TabsContent>
    </Tabs>
  );
}

function Overview() {
  const [rows, setRows] = React.useState<SummaryRow[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    let active = true;
    fetch("/api/admin/attendance/summary", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (active) {
          setRows(d.rows ?? []);
          setLoading(false);
        }
      })
      .catch(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const avg = rows.length ? Math.round(rows.reduce((s, r) => s + r.pct, 0) / rows.length) : 0;
  const atRisk = rows.filter((r) => r.pct < MIN).length;

  const stats = [
    { icon: Users, label: "Students tracked", value: String(rows.length), tone: "text-foreground" },
    { icon: ClipboardCheck, label: "Avg. attendance", value: `${avg}%`, tone: "text-primary" },
    { icon: TriangleAlert, label: `Below ${MIN}%`, value: String(atRisk), tone: atRisk ? "text-destructive" : "text-success" },
  ];

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-3 gap-4">
        {stats.map((s) => (
          <div key={s.label} className="card-surface p-5">
            <span className="inline-flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <s.icon className="size-5" />
            </span>
            <p className="mt-4 text-sm text-muted-foreground">{s.label}</p>
            <p className={cn("mt-0.5 font-display text-2xl font-bold tracking-tight tabular-nums", s.tone)}>{s.value}</p>
          </div>
        ))}
      </div>

      <div className="card-surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th className="px-5 py-3 font-medium">Student</th>
                <th className="px-5 py-3 font-medium">Batch</th>
                <th className="px-5 py-3 text-center font-medium">Sessions</th>
                <th className="px-5 py-3 text-center font-medium">P / L / A</th>
                <th className="px-5 py-3 text-right font-medium">Attendance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loading
                ? Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i}>
                      <td className="px-5 py-3"><div className="flex items-center gap-3"><Skeleton className="size-9 rounded-full" /><Skeleton className="h-3.5 w-28" /></div></td>
                      <td className="px-5 py-3"><Skeleton className="h-3 w-32" /></td>
                      <td className="px-5 py-3"><Skeleton className="mx-auto h-3 w-8" /></td>
                      <td className="px-5 py-3"><Skeleton className="mx-auto h-3 w-16" /></td>
                      <td className="px-5 py-3"><Skeleton className="ml-auto h-3 w-12" /></td>
                    </tr>
                  ))
                : rows.map((r) => {
                    const batch = getBatch(r.batch);
                    return (
                      <tr key={r.studentId} className="transition-colors hover:bg-accent/40">
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-3">
                            <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-gradient-brand text-xs font-semibold text-white">{initials(r.name)}</span>
                            <div className="min-w-0">
                              <p className="truncate font-medium">{r.name}</p>
                              <p className="font-mono text-xs text-muted-foreground">{r.studentId}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3 text-muted-foreground">{batch ? `${batch.courseTitle} · ${batch.shift}` : r.batch}</td>
                        <td className="px-5 py-3 text-center tabular-nums">{r.total}</td>
                        <td className="px-5 py-3 text-center tabular-nums">
                          <span className="text-success">{r.present}</span> / <span className="text-warning">{r.late}</span> / <span className="text-destructive">{r.absent}</span>
                        </td>
                        <td className="px-5 py-3 text-right">
                          <span className={cn("font-semibold tabular-nums", pctTone(r.pct))}>{r.pct}%</span>
                          {r.pct < MIN && (
                            <span className="ml-2 inline-flex items-center gap-1 rounded-full bg-destructive/12 px-2 py-0.5 text-[0.65rem] font-semibold text-destructive">
                              <TriangleAlert className="size-3" /> At risk
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
            </tbody>
          </table>
        </div>
        {!loading && rows.length === 0 && (
          <div className="flex flex-col items-center gap-2 py-14 text-center text-muted-foreground">
            <ClipboardCheck className="size-7" />
            <p className="text-sm">No attendance recorded yet. Mark some in the “Mark / Override” tab.</p>
          </div>
        )}
      </div>
    </div>
  );
}
