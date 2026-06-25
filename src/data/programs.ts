import { courses } from "@/data/courses";

/**
 * Programs (= courses) and their batches. Every course runs two batches —
 * a Morning and an Afternoon shift. Students belong to exactly one batch
 * (course + shift); faculty mark attendance per batch.
 */

export const SHIFTS = ["Morning", "Afternoon"] as const;
export type Shift = (typeof SHIFTS)[number];

const SHIFT_TIME: Record<Shift, string> = {
  Morning: "9:00 AM – 12:00 PM",
  Afternoon: "2:00 PM – 5:00 PM",
};

export interface Batch {
  id: string; // `${courseSlug}__${shift}`, e.g. "full-stack-web-development__morning"
  courseSlug: string;
  courseTitle: string;
  shift: Shift;
  label: string; // "Full-Stack Web Development · Morning"
  time: string;
}

export interface Program {
  slug: string;
  title: string;
  fees: number;
  batches: Batch[];
}

function makeBatch(courseSlug: string, courseTitle: string, shift: Shift): Batch {
  return {
    id: `${courseSlug}__${shift.toLowerCase()}`,
    courseSlug,
    courseTitle,
    shift,
    label: `${courseTitle} · ${shift}`,
    time: SHIFT_TIME[shift],
  };
}

export const programs: Program[] = courses.map((c) => ({
  slug: c.slug,
  title: c.title,
  fees: c.fees,
  batches: SHIFTS.map((shift) => makeBatch(c.slug, c.title, shift)),
}));

export const allBatches: Batch[] = programs.flatMap((p) => p.batches);

/** Batches for a course, looked up by its title (how Student.course is stored). */
export function batchesForCourseTitle(title: string): Batch[] {
  return programs.find((p) => p.title === title)?.batches ?? [];
}

export function getBatch(id: string): Batch | undefined {
  return allBatches.find((b) => b.id === id);
}

export function programByTitle(title: string): Program | undefined {
  return programs.find((p) => p.title === title);
}
