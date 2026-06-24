import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, UserRound } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { CoursePlayer } from "@/components/student/course-player";
import { getCurriculum, getEnrolledCourse } from "@/data/student";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const course = getEnrolledCourse(slug);
  return { title: course ? course.title : "Course" };
}

export default async function StudentCoursePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const course = getEnrolledCourse(slug);
  if (!course) notFound();
  const modules = getCurriculum(slug);

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/student/courses"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-4" /> My courses
        </Link>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
          <div>
            <Badge variant="brand" className="mb-2">{course.category}</Badge>
            <h1 className="font-display text-2xl font-bold tracking-tight lg:text-3xl">{course.title}</h1>
            <p className="mt-1.5 inline-flex items-center gap-1.5 text-sm text-muted-foreground">
              <UserRound className="size-4" /> {course.instructor}
            </p>
          </div>
          <div className="text-right">
            <p className="font-display text-2xl font-bold tabular-nums text-gradient">{course.progress}%</p>
            <p className="text-xs text-muted-foreground">{course.completedLessons}/{course.totalLessons} lessons</p>
          </div>
        </div>
      </div>

      <CoursePlayer modules={modules} />
    </div>
  );
}
