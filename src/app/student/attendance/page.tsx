import type { Metadata } from "next";
import { CalendarCheck, CheckCircle2, Clock, ShieldCheck, XCircle } from "lucide-react";
import { PageHeading } from "@/components/portal/page-header";
import { attendanceByCourse, attendanceLog, minAttendance } from "@/data/student";
import { getSessionStudent } from "@/lib/student/session";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Attendance" };

const statusMeta: Record<string, { label: string; cls: string; dot: string; icon: React.ComponentType<{ className?: string }> }> = {
  present: { label: "Present", cls: "bg-success/12 text-success", dot: "bg-success", icon: CheckCircle2 },
  late: { label: "Late", cls: "bg-warning/15 text-warning", dot: "bg-warning", icon: Clock },
  absent: { label: "Absent", cls: "bg-destructive/12 text-destructive", dot: "bg-destructive", icon: XCircle },
};

interface CourseRow { course: string; present: number; total: number; pct: number }
interface LogRow { id: string; date: string; time: string; course: string; topic: string; status: string }

export default async function StudentAttendancePage() {
  const me = await getSessionStudent();

  let byCourse: CourseRow[];
  let log: LogRow[];
  let present: number;
  let total: number;
  let pct: number;

  if (me && me.attendanceRecords.length) {
    const groups = new Map<string, { attended: number; total: number }>();
    for (const r of me.attendanceRecords) {
      const g = groups.get(r.course) ?? { attended: 0, total: 0 };
      g.total += 1;
      if (r.status === "present" || r.status === "late") g.attended += 1;
      groups.set(r.course, g);
    }
    byCourse = [...groups.entries()].map(([course, g]) => ({
      course,
      present: g.attended,
      total: g.total,
      pct: g.total > 0 ? Math.round((g.attended / g.total) * 100) : 0,
    }));
    log = me.attendanceRecords.map((r, i) => ({
      id: `${r.course}-${r.date}-${i}`,
      date: r.date,
      time: "",
      course: r.course,
      topic: "Class session",
      status: r.status,
    }));
    total = me.attendanceRecords.length;
    present = me.attendanceRecords.filter((r) => r.status === "present").length;
    pct = me.attendance; // admin-tracked overall attendance is the headline figure
  } else {
    byCourse = attendanceByCourse;
    log = attendanceLog;
    present = attendanceByCourse.reduce((s, c) => s + c.present, 0);
    total = attendanceByCourse.reduce((s, c) => s + c.total, 0);
    pct = total > 0 ? Math.round((present / total) * 100) : 0;
  }

  const inGoodStanding = pct >= minAttendance;
  const lateCount = log.filter((s) => s.status === "late").length;

  return (
    <div className="space-y-6">
      <PageHeading title="Attendance" description="Your class attendance across all enrolled courses." />

      {/* Hero: overall ring + per-course breakdown */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card-surface flex flex-col items-center justify-center gap-4 p-6 text-center">
          <AttendanceRing value={pct} />
          <div>
            <p className="font-display text-sm font-semibold tracking-tight">Overall attendance</p>
            <p className="mt-0.5 text-sm text-muted-foreground tabular-nums">
              {present} of {total} classes attended
            </p>
          </div>
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold",
              inGoodStanding ? "bg-success/12 text-success" : "bg-destructive/12 text-destructive",
            )}
          >
            <ShieldCheck className="size-3.5" />
            {inGoodStanding ? "In good standing" : "Below minimum"}
          </span>
        </div>

        <div className="card-surface p-6 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold tracking-tight">By course</h2>
            <span className="text-xs text-muted-foreground">
              Minimum required · <span className="font-semibold text-foreground tabular-nums">{minAttendance}%</span>
            </span>
          </div>
          <ul className="mt-5 space-y-5">
            {byCourse.map((a) => (
              <li key={a.course}>
                <div className="flex items-center justify-between text-sm">
                  <span className="truncate pr-3 font-medium">{a.course}</span>
                  <span className="shrink-0 text-muted-foreground tabular-nums">
                    {a.present}/{a.total} ·{" "}
                    <span className={cn("font-semibold", a.pct >= 90 ? "text-success" : a.pct >= minAttendance ? "text-warning" : "text-destructive")}>
                      {a.pct}%
                    </span>
                  </span>
                </div>
                <div className="relative mt-2 h-2 overflow-hidden rounded-full bg-muted">
                  <div
                    className={cn("h-full rounded-full", a.pct >= 90 ? "bg-success" : a.pct >= minAttendance ? "bg-warning" : "bg-destructive")}
                    style={{ width: `${a.pct}%` }}
                  />
                  <span
                    className="absolute top-1/2 h-3 w-px -translate-y-1/2 bg-foreground/30"
                    style={{ left: `${minAttendance}%` }}
                    aria-hidden
                  />
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Session log */}
      <div className="card-surface overflow-hidden">
        <div className="flex items-center justify-between p-5">
          <div>
            <h2 className="font-display text-base font-semibold tracking-tight">Recent sessions</h2>
            <p className="mt-0.5 text-sm text-muted-foreground">
              {present} present · {lateCount} late · {total - present - lateCount} absent
            </p>
          </div>
          <CalendarCheck className="size-5 text-muted-foreground" />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-y border-border bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th className="px-5 py-3 font-medium">Date</th>
                <th className="px-5 py-3 font-medium">Course</th>
                <th className="px-5 py-3 font-medium">Topic</th>
                <th className="px-5 py-3 text-right font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {log.map((s) => {
                const meta = statusMeta[s.status] ?? statusMeta.present;
                return (
                  <tr key={s.id} className="transition-colors hover:bg-accent/40">
                    <td className="px-5 py-3.5">
                      <p className="font-medium">{s.date}</p>
                      {s.time && <p className="text-xs text-muted-foreground">{s.time}</p>}
                    </td>
                    <td className="px-5 py-3.5 text-muted-foreground">{s.course}</td>
                    <td className="px-5 py-3.5">{s.topic}</td>
                    <td className="px-5 py-3.5 text-right">
                      <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold", meta.cls)}>
                        <meta.icon className="size-3.5" /> {meta.label}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function AttendanceRing({ value }: { value: number }) {
  const r = 52;
  const c = 2 * Math.PI * r;
  const offset = c - (value / 100) * c;
  return (
    <div className="relative inline-flex size-36 items-center justify-center">
      <svg viewBox="0 0 120 120" className="size-36 -rotate-90">
        <circle cx="60" cy="60" r={r} fill="none" stroke="hsl(var(--muted))" strokeWidth="10" />
        <circle
          cx="60"
          cy="60"
          r={r}
          fill="none"
          stroke="hsl(var(--success))"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="font-display text-3xl font-bold tabular-nums">{value}%</span>
      </div>
    </div>
  );
}
