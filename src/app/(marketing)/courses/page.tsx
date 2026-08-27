import type { Metadata } from "next";
import { PageHeader } from "@/components/site/page-header";
import { CoursesExplorer } from "@/components/site/courses-explorer";
import { getPublicCourses } from "@/lib/courses";

export const metadata: Metadata = {
  title: "Courses",
  description:
    "Explore industry-aligned programs at IICE Kalinga — from full-stack development to data science, design, and more.",
};

export const dynamic = "force-dynamic";

export default async function CoursesPage() {
  const courses = await getPublicCourses();
  return (
    <>
      <PageHeader
        eyebrow="Programs"
        title={
          <>
            Find the course that{" "}
            <span className="text-gradient">changes everything</span>
          </>
        }
        description="Hands-on, mentor-led programs designed with hiring partners — so what you learn is exactly what the industry needs."
      />
      <section className="container pb-24">
        <CoursesExplorer courses={courses} />
      </section>
    </>
  );
}
