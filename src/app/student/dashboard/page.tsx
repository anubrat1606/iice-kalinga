import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  BookOpen,
  CalendarCheck,
  Clock,
  CreditCard,
  GraduationCap,
  PlayCircle,
  Wallet,
} from "lucide-react";
import { PageHeading } from "@/components/portal/page-header";
import { CourseProgressCard } from "@/components/student/course-progress-card";
import { Button } from "@/components/ui/button";
import {
  attendanceByCourse,
  enrolledCourses,
  overallAttendance,
  payments,
  upcomingExams,
} from "@/data/student";
import { courses as courseCatalog } from "@/data/courses";
import { getSessionStudent } from "@/lib/student/session";
import { isDbConfigured, connectDB } from "@/lib/db/mongoose";
import { formatINR, cn } from "@/lib/utils";

interface RealExam {
  id: string;
  title: string;
  course: string;
  date: string;
  time: string;
  mode: string;
}

async function getRealUpcomingExams(myCourses: string[]): Promise<RealExam[]> {
  if (!isDbConfigured() || !myCourses.length) return [];
  await connectDB();
  const { Exam } = await import("@/models/Exam");
  // `date` is a free-form display string (e.g. "22 Jun 2026"), not ISO — filter/sort
  // by parsing in JS rather than a Mongo string comparison, which would be unreliable.
  const now = Date.now();
  const all = await Exam.find({ course: { $in: myCourses } }).lean();
  const docs = (all as any[])
    .filter((e) => e.date && new Date(e.date).getTime() >= now)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(0, 3);
  return (docs as any[]).map((e) => ({
    id: String(e._id),
    title: e.title,
    course: e.course,
    date: e.date,
    time: e.time || "—",
    mode: e.mode || "Online",
  }));
}

function daysUntil(dateStr: string): number {
  const target = new Date(dateStr).getTime();
  return Math.max(0, Math.ceil((target - Date.now()) / 86400000));
}

export default async function StudentDashboardPage() {
  const me = await getSessionStudent();

  // ── Demo mode (no DB / no linked student): keep the original showcase content ──
  if (!me) {
    const firstName = "Ishaan";
    const realAttendance = overallAttendance;
    const featured = enrolledCourses[0];
    const avgProgress = Math.round(
      enrolledCourses.reduce((s, c) => s + c.progress, 0) / enrolledCourses.length,
    );
    const due = payments.find((p) => p.status === "due");
    const stats = [
      { icon: BookOpen, label: "Enrolled courses", value: String(enrolledCourses.length) },
      { icon: GraduationCap, label: "Avg. progress", value: `${avgProgress}%` },
      { icon: CalendarCheck, label: "Attendance", value: `${realAttendance}%` },
      { icon: CalendarCheck, label: "Upcoming exams", value: String(upcomingExams.length) },
    ];

    return (
      <div className="space-y-6">
        <PageHeading title={`Welcome back, ${firstName} 👋`} description="Pick up right where you left off.">
          <Button asChild variant="gradient" className="h-10">
            <Link href={`/student/courses/${featured.slug}`}>
              <PlayCircle className="size-4" /> Resume learning
            </Link>
          </Button>
        </PageHeading>

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="card-surface p-5">
              <span className="inline-flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <s.icon className="size-5" />
              </span>
              <p className="mt-4 text-sm text-muted-foreground">{s.label}</p>
              <p className="mt-0.5 font-display text-2xl font-bold tracking-tight tabular-nums">{s.value}</p>
            </div>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <div className="relative overflow-hidden rounded-2xl border border-border shadow-soft">
              <Image src={featured.thumbnail} alt="" fill priority className="object-cover" sizes="66vw" />
              <div className="absolute inset-0 bg-gradient-to-r from-background via-background/90 to-background/40" />
              <div className="relative flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
                <div className="max-w-md">
                  <span className="text-xs font-semibold uppercase tracking-wide text-primary">Continue learning</span>
                  <h2 className="mt-1 font-display text-xl font-bold tracking-tight">{featured.title}</h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Up next · <span className="font-medium text-foreground">{featured.nextLesson}</span>
                  </p>
                  <div className="mt-4 flex items-center gap-3">
                    <div className="h-2 w-40 overflow-hidden rounded-full bg-muted">
                      <div className="h-full rounded-full bg-gradient-brand" style={{ width: `${featured.progress}%` }} />
                    </div>
                    <span className="text-sm font-semibold tabular-nums">{featured.progress}%</span>
                  </div>
                </div>
                <Button asChild variant="gradient" size="lg" className="shrink-0">
                  <Link href={`/student/courses/${featured.slug}`}>
                    Resume <ArrowRight className="size-4" />
                  </Link>
                </Button>
              </div>
            </div>

            <section>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-display text-lg font-semibold tracking-tight">My courses</h2>
                <Button asChild variant="ghost" size="sm">
                  <Link href="/student/courses">
                    View all <ArrowRight className="size-4" />
                  </Link>
                </Button>
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                {enrolledCourses.map((c) => (
                  <CourseProgressCard key={c.slug} course={c} />
                ))}
              </div>
            </section>
          </div>

          <div className="space-y-6">
            <div className="card-surface p-5">
              <h3 className="font-display text-base font-semibold tracking-tight">Upcoming exams</h3>
              <ul className="mt-4 space-y-3">
                {upcomingExams.map((e) => (
                  <li key={e.id} className="rounded-xl border border-border bg-background/50 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-medium">{e.title}</p>
                        <p className="mt-0.5 text-xs text-muted-foreground">{e.course}</p>
                      </div>
                      <span className="shrink-0 rounded-full bg-warning/12 px-2 py-0.5 text-xs font-semibold text-warning">
                        in {e.days}d
                      </span>
                    </div>
                    <div className="mt-3 flex items-center gap-3 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <CalendarCheck className="size-3.5" /> {e.date}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="size-3.5" /> {e.time}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="card-surface p-5">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-base font-semibold tracking-tight">Attendance</h3>
                <AttendanceRing value={realAttendance} />
              </div>
              <ul className="mt-4 space-y-3">
                {attendanceByCourse.map((a) => (
                  <li key={a.course}>
                    <div className="flex items-center justify-between text-xs">
                      <span className="truncate pr-2 text-muted-foreground">{a.course}</span>
                      <span className="font-medium tabular-nums">{a.pct}%</span>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted">
                      <div
                        className={cn("h-full rounded-full", a.pct >= 90 ? "bg-success" : a.pct >= 80 ? "bg-warning" : "bg-destructive")}
                        style={{ width: `${a.pct}%` }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {due && (
              <div className="card-surface p-5">
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <CreditCard className="size-4 text-primary" /> Payment due
                </div>
                <p className="mt-3 font-display text-2xl font-bold tabular-nums">{formatINR(due.amount)}</p>
                <p className="text-xs text-muted-foreground">{due.label}</p>
                <Button variant="gradient" size="sm" className="mt-4 w-full">
                  Pay now
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ── Real student, real data ──
  const firstName = me.name.split(" ")[0];
  const myCourses = me.courses.length ? me.courses : [me.course].filter(Boolean);
  const realExams = await getRealUpcomingExams(myCourses);

  const feesDue = me.feesTotal - me.feesPaid;
  const feesPaidPct = me.feesTotal > 0 ? Math.min(100, Math.round((me.feesPaid / me.feesTotal) * 100)) : 100;

  // Real per-course attendance, computed from this student's actual attendance records.
  const attendanceGrouped = new Map<string, { present: number; total: number }>();
  for (const rec of me.attendanceRecords) {
    const key = rec.course || me.course;
    const entry = attendanceGrouped.get(key) ?? { present: 0, total: 0 };
    entry.total += 1;
    if (rec.status === "present") entry.present += 1;
    attendanceGrouped.set(key, entry);
  }
  const realAttendanceByCourse = [...attendanceGrouped.entries()].map(([course, v]) => ({
    course,
    pct: v.total ? Math.round((v.present / v.total) * 100) : me.attendance,
  }));
  if (!realAttendanceByCourse.length) {
    realAttendanceByCourse.push(...myCourses.map((c) => ({ course: c, pct: me.attendance })));
  }

  const stats = [
    { icon: BookOpen, label: "Enrolled courses", value: String(myCourses.length) },
    { icon: Wallet, label: "Fees paid", value: `${feesPaidPct}%` },
    { icon: CalendarCheck, label: "Attendance", value: `${me.attendance}%` },
    { icon: GraduationCap, label: "Upcoming exams", value: String(realExams.length) },
  ];

  const primaryCourseTitle = myCourses[0];
  const primaryCourse = courseCatalog.find((c) => c.title === primaryCourseTitle);

  return (
    <div className="space-y-6">
      <PageHeading title={`Welcome back, ${firstName} 👋`} description="Here's where things stand today.">
        <Button asChild variant="gradient" className="h-10">
          <Link href="/student/courses">
            <PlayCircle className="size-4" /> View my courses
          </Link>
        </Button>
      </PageHeading>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="card-surface p-5">
            <span className="inline-flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <s.icon className="size-5" />
            </span>
            <p className="mt-4 text-sm text-muted-foreground">{s.label}</p>
            <p className="mt-0.5 font-display text-2xl font-bold tracking-tight tabular-nums">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* Primary enrolment banner */}
          <div className="relative overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-primary/10 via-primary/5 to-transparent p-6 shadow-soft">
            <span className="text-xs font-semibold uppercase tracking-wide text-primary">
              {primaryCourse?.stream ?? "Enrolled"}
            </span>
            <h2 className="mt-1 font-display text-xl font-bold tracking-tight">{primaryCourseTitle}</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Batch <span className="font-medium text-foreground">{me.batch || "Unassigned"}</span>
              {primaryCourse && <> · {primaryCourse.durationMonths} month{primaryCourse.durationMonths > 1 ? "s" : ""}</>}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-4 text-sm">
              <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                <CalendarCheck className="size-4" /> {me.attendance}% attendance
              </span>
              <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                <Wallet className="size-4" /> {formatINR(me.feesPaid)} / {formatINR(me.feesTotal)} paid
              </span>
            </div>
          </div>

          {/* My courses */}
          <section>
            <h2 className="mb-4 font-display text-lg font-semibold tracking-tight">My courses</h2>
            <div className="grid gap-5 sm:grid-cols-2">
              {myCourses.map((title) => {
                const c = courseCatalog.find((x) => x.title === title);
                return (
                  <div key={title} className="rounded-2xl border border-border bg-card p-5 shadow-soft">
                    <div className="flex items-center justify-between">
                      <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
                        {c?.stream ?? "IICE"}
                      </span>
                      {c?.level && <span className="text-xs text-muted-foreground">{c.level}</span>}
                    </div>
                    <h3 className="mt-3 font-display text-base font-semibold leading-snug">{title}</h3>
                    <p className="mt-1 text-xs text-muted-foreground">Batch {me.batch || "Unassigned"}</p>
                    {c && (
                      <p className="mt-3 text-sm font-semibold tabular-nums">{formatINR(c.fees)}</p>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <div className="card-surface p-5">
            <h3 className="font-display text-base font-semibold tracking-tight">Upcoming exams</h3>
            {realExams.length ? (
              <ul className="mt-4 space-y-3">
                {realExams.map((e) => (
                  <li key={e.id} className="rounded-xl border border-border bg-background/50 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-medium">{e.title}</p>
                        <p className="mt-0.5 text-xs text-muted-foreground">{e.course}</p>
                      </div>
                      <span className="shrink-0 rounded-full bg-warning/12 px-2 py-0.5 text-xs font-semibold text-warning">
                        in {daysUntil(e.date)}d
                      </span>
                    </div>
                    <div className="mt-3 flex items-center gap-3 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <CalendarCheck className="size-3.5" /> {e.date}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="size-3.5" /> {e.time}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-sm text-muted-foreground">No exams scheduled yet.</p>
            )}
          </div>

          <div className="card-surface p-5">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-semibold tracking-tight">Attendance</h3>
              <AttendanceRing value={me.attendance} />
            </div>
            <ul className="mt-4 space-y-3">
              {realAttendanceByCourse.map((a) => (
                <li key={a.course}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="truncate pr-2 text-muted-foreground">{a.course}</span>
                    <span className="font-medium tabular-nums">{a.pct}%</span>
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted">
                    <div
                      className={cn("h-full rounded-full", a.pct >= 90 ? "bg-success" : a.pct >= 80 ? "bg-warning" : "bg-destructive")}
                      style={{ width: `${a.pct}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {feesDue > 0 && (
            <div className="card-surface p-5">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <CreditCard className="size-4 text-primary" /> Payment due
              </div>
              <p className="mt-3 font-display text-2xl font-bold tabular-nums">{formatINR(feesDue)}</p>
              <p className="text-xs text-muted-foreground">{primaryCourseTitle} · outstanding balance</p>
              <Button asChild variant="gradient" size="sm" className="mt-4 w-full">
                <Link href="/student/payments">View payments</Link>
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function AttendanceRing({ value }: { value: number }) {
  const r = 18;
  const c = 2 * Math.PI * r;
  const offset = c - (value / 100) * c;
  return (
    <div className="relative inline-flex size-12 items-center justify-center">
      <svg viewBox="0 0 44 44" className="size-12 -rotate-90">
        <circle cx="22" cy="22" r={r} fill="none" stroke="hsl(var(--muted))" strokeWidth="4" />
        <circle
          cx="22"
          cy="22"
          r={r}
          fill="none"
          stroke="hsl(var(--success))"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
        />
      </svg>
      <span className="absolute text-xs font-bold tabular-nums">{value}</span>
    </div>
  );
}
