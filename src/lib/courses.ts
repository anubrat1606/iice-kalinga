import { courses as seedCourses, type Course } from "@/data/courses";
import { isDbConfigured, connectDB } from "@/lib/db/mongoose";

/**
 * Live course catalog for the public site and payment flows. The static
 * `@/data/courses` array supplies content (summary, level, badges) that the
 * admin `Course` model doesn't store; DB values for fees/duration/category/
 * status win when present, so admin edits in Courses management show up
 * everywhere the catalog is rendered or priced.
 */
export async function getPublicCourses(): Promise<Course[]> {
  if (!isDbConfigured()) return seedCourses;

  await connectDB();
  const { Course: CourseModel } = await import("@/models/Course");
  const docs = (await CourseModel.find().lean()) as any[];
  if (!docs.length) return seedCourses;

  const bySlug = new Map(docs.map((d) => [d.slug, d]));
  return seedCourses
    .map((c) => {
      const live = bySlug.get(c.slug);
      if (!live) return c;
      return {
        ...c,
        title: live.title ?? c.title,
        fees: live.fees ?? c.fees,
        durationMonths: live.durationMonths ?? c.durationMonths,
        category: (live.category as Course["category"]) ?? c.category,
      };
    })
    .filter((c) => {
      const live = bySlug.get(c.slug);
      return !live || live.status === "published";
    });
}

export async function getCourseBySlug(slug: string): Promise<Course | undefined> {
  const list = await getPublicCourses();
  return list.find((c) => c.slug === slug);
}

export async function getCourseByTitle(title: string): Promise<Course | undefined> {
  const list = await getPublicCourses();
  return list.find((c) => c.title === title);
}
