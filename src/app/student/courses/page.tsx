import type { Metadata } from "next";
import { PageHeading } from "@/components/portal/page-header";
import { CourseProgressCard } from "@/components/student/course-progress-card";
import { enrolledCourses } from "@/data/student";
import { courses as courseCatalog } from "@/data/courses";
import { getSessionStudent } from "@/lib/student/session";
import { formatINR } from "@/lib/utils";

export const metadata: Metadata = { title: "My Courses" };

export default async function StudentCoursesPage() {
  const me = await getSessionStudent();

  if (!me) {
    return (
      <div className="space-y-6">
        <PageHeading title="My courses" description="Your enrolled programs and progress." />
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {enrolledCourses.map((c) => (
            <CourseProgressCard key={c.slug} course={c} />
          ))}
        </div>
      </div>
    );
  }

  const myCourses = me.courses.length ? me.courses : [me.course].filter(Boolean);

  return (
    <div className="space-y-6">
      <PageHeading title="My courses" description="Your enrolled programs at IICE Kalinga." />
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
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
              {c?.summary && <p className="mt-2 line-clamp-2 text-xs text-muted-foreground">{c.summary}</p>}
              <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
                <span className="text-xs text-muted-foreground">Attendance</span>
                <span className="text-sm font-semibold tabular-nums">{me.attendance}%</span>
              </div>
              {c && (
                <div className="mt-1.5 flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">Course fee</span>
                  <span className="text-sm font-semibold tabular-nums">{formatINR(c.fees)}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
