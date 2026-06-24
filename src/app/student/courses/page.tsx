import type { Metadata } from "next";
import { PageHeading } from "@/components/portal/page-header";
import { CourseProgressCard } from "@/components/student/course-progress-card";
import { enrolledCourses } from "@/data/student";

export const metadata: Metadata = { title: "My Courses" };

export default function StudentCoursesPage() {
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
