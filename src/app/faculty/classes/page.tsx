import Link from "next/link";
import type { Metadata } from "next";
import { CalendarCheck, Clock, MapPin, Users, Video } from "lucide-react";
import { PageHeading } from "@/components/portal/page-header";
import { Button } from "@/components/ui/button";
import { facultyClasses } from "@/data/faculty";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "My Classes" };

export default function FacultyClassesPage() {
  const totalStudents = facultyClasses.reduce((s, c) => s + c.students, 0);

  return (
    <div className="space-y-6">
      <PageHeading title="My Classes" description="The batches and courses you're currently teaching." />

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Stat label="Active classes" value={String(facultyClasses.length)} />
        <Stat label="Total students" value={String(totalStudents)} />
        <Stat label="On-campus" value={String(facultyClasses.filter((c) => c.mode === "On-campus").length)} />
        <Stat label="Online" value={String(facultyClasses.filter((c) => c.mode === "Online").length)} />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {facultyClasses.map((c) => (
          <div key={c.id} className="card-surface flex flex-col p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-display text-base font-semibold tracking-tight">{c.course}</h3>
                <div className="mt-1.5 flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-primary/12 px-2.5 py-0.5 text-xs font-semibold text-primary">{c.batch}</span>
                  <span
                    className={cn(
                      "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium",
                      c.mode === "Online" ? "bg-info/12 text-info" : "bg-violet-500/12 text-violet-500",
                    )}
                  >
                    {c.mode === "Online" ? <Video className="size-3" /> : <MapPin className="size-3" />} {c.mode}
                  </span>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
                <Users className="size-4" /> {c.students}
              </span>
            </div>

            <div className="mt-4 space-y-2 text-sm text-muted-foreground">
              <p className="flex items-center gap-2">
                <CalendarCheck className="size-4 shrink-0" /> {c.schedule}
              </p>
              <p className="flex items-center gap-2">
                <MapPin className="size-4 shrink-0" /> {c.room}
              </p>
            </div>

            <div className="mt-4">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Syllabus progress</span>
                <span className="font-semibold tabular-nums">{c.progress}%</span>
              </div>
              <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-muted">
                <div className="h-full rounded-full bg-gradient-brand" style={{ width: `${c.progress}%` }} />
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
              <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                <Clock className="size-3.5" /> Next · <span className="font-medium text-foreground">{c.nextSession}</span>
              </span>
              <div className="flex items-center gap-2">
                <Button asChild variant="outline" size="sm">
                  <Link href="/faculty/students">Roster</Link>
                </Button>
                <Button asChild variant="gradient" size="sm">
                  <Link href="/faculty/attendance">
                    <CalendarCheck className="size-4" /> Attendance
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        ))}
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
