import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SectionHeading } from "@/components/site/section-heading";
import { CourseCard } from "@/components/site/course-card";
import { Button } from "@/components/ui/button";
import { StaggerGroup, StaggerItem } from "@/components/motion/reveal";
import { getPublicCourses } from "@/lib/courses";

export async function FeaturedCourses() {
  const courses = await getPublicCourses();
  const featured = courses.slice(0, 6);
  return (
    <section className="relative py-20 lg:py-28">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-dot opacity-50 mask-b-faded" />
      <div className="container">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
          <SectionHeading
            align="left"
            eyebrow="Programs"
            title={
              <>
                Career-defining{" "}
                <span className="text-gradient">courses</span>
              </>
            }
            description="Industry-aligned programs taught by practitioners, with hands-on projects and a verified certificate on completion."
            className="max-w-2xl"
          />
          <Button asChild variant="outline" className="shrink-0">
            <Link href="/courses">
              View all courses <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>

        <StaggerGroup className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((course, i) => (
            <StaggerItem key={course.slug} className="h-full">
              <CourseCard course={course} priority={i < 3} />
            </StaggerItem>
          ))}
        </StaggerGroup>
      </div>
    </section>
  );
}
