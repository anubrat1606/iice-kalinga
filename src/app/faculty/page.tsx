import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck,
  ClipboardCheck,
  Clock,
  FileUp,
  MapPin,
  Users,
} from "lucide-react";
import { PageHeading } from "@/components/portal/page-header";
import { Button } from "@/components/ui/button";
import { facultyStats, pendingSubmissions, todaysClasses } from "@/data/faculty";
import { initials, cn } from "@/lib/utils";

const quickActions = [
  { icon: CalendarCheck, label: "Mark attendance", href: "/faculty/attendance", ready: true },
  { icon: FileUp, label: "Upload notes", href: "/faculty/notes", ready: true },
  { icon: ClipboardCheck, label: "Create assignment", href: "/faculty/assignments", ready: true },
];

export default function FacultyDashboardPage() {
  return (
    <div className="space-y-6">
      <PageHeading title="Good morning, Dr. Nair 👋" description="Here's your teaching day at a glance.">
        <Button asChild variant="gradient" className="h-10">
          <Link href="/faculty/attendance">
            <CalendarCheck className="size-4" /> Mark attendance
          </Link>
        </Button>
      </PageHeading>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {facultyStats.map((s) => (
          <div key={s.key} className="card-surface p-5">
            <p className="text-sm text-muted-foreground">{s.label}</p>
            <p className="mt-1 font-display text-3xl font-bold tracking-tight tabular-nums">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {quickActions.map((a) => (
          <Link
            key={a.label}
            href={a.ready ? a.href : "#"}
            aria-disabled={!a.ready}
            className={cn(
              "group flex items-center gap-3 rounded-2xl border border-border bg-card p-4 shadow-soft transition-all",
              a.ready ? "hover:border-primary/30 hover:shadow-soft-md" : "pointer-events-none opacity-60",
            )}
          >
            <span className="inline-flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary transition-transform group-hover:scale-110">
              <a.icon className="size-5" />
            </span>
            <span className="flex-1 font-medium">{a.label}</span>
            {a.ready ? (
              <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
            ) : (
              <span className="rounded-full border border-border px-1.5 py-0.5 text-[0.6rem] font-medium uppercase text-muted-foreground/60">
                Soon
              </span>
            )}
          </Link>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card-surface lg:col-span-2">
          <div className="flex items-center justify-between p-5">
            <div>
              <h3 className="font-display text-base font-semibold tracking-tight">Today's schedule</h3>
              <p className="mt-0.5 text-sm text-muted-foreground">3 sessions · Tue, 19 Jun</p>
            </div>
          </div>
          <ul className="divide-y divide-border">
            {todaysClasses.map((c) => (
              <li key={c.id} className="flex items-center gap-4 px-5 py-4">
                <div className="w-20 shrink-0 text-sm font-semibold tabular-nums">{c.time}</div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{c.course}</p>
                  <p className="mt-0.5 flex items-center gap-3 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <Users className="size-3.5" /> {c.batch}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="size-3.5" /> {c.room}
                    </span>
                  </p>
                </div>
                {c.status === "now" ? (
                  <Button asChild size="sm" variant="gradient">
                    <Link href="/faculty/attendance">
                      Take attendance
                    </Link>
                  </Button>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
                    <Clock className="size-3.5" /> Upcoming
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>

        <div className="card-surface p-5">
          <h3 className="font-display text-base font-semibold tracking-tight">Pending reviews</h3>
          <p className="mt-0.5 text-sm text-muted-foreground">Submissions awaiting your feedback</p>
          <ul className="mt-4 space-y-3">
            {pendingSubmissions.map((s) => (
              <li key={s.id} className="flex items-center gap-3 rounded-xl border border-border bg-background/50 p-3">
                <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-gradient-brand text-xs font-semibold text-white">
                  {initials(s.student)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{s.student}</p>
                  <p className="truncate text-xs text-muted-foreground">{s.assignment}</p>
                </div>
                <span className="shrink-0 text-xs text-muted-foreground">{s.at}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
