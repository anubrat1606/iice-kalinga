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
  TrendingUp,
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
import { getSessionStudent } from "@/lib/student/session";
import { formatINR, cn } from "@/lib/utils";

export default async function StudentDashboardPage() {
  const me = await getSessionStudent();
  const firstName = me?.name?.split(" ")[0] ?? "Ishaan";
  const realAttendance = me?.attendance ?? overallAttendance;
  const featured = enrolledCourses[0];
  const avgProgress = Math.round(
    enrolledCourses.reduce((s, c) => s + c.progress, 0) / enrolledCourses.length,
  );
  const due = me
    ? me.feesTotal - me.feesPaid > 0
      ? { amount: me.feesTotal - me.feesPaid, label: `${me.course} · outstanding balance` }
      : null
    : payments.find((p) => p.status === "due");

  const stats = [
    { icon: BookOpen, label: "Enrolled courses", value: String(enrolledCourses.length) },
    { icon: TrendingUp, label: "Avg. progress", value: `${avgProgress}%` },
    { icon: CalendarCheck, label: "Attendance", value: `${realAttendance}%` },
    { icon: GraduationCap, label: "Upcoming exams", value: String(upcomingExams.length) },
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
          {/* Continue learning */}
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

          {/* My courses */}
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

        {/* Sidebar */}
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
