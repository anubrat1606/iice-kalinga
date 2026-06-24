export interface Certificate {
  number: string;
  studentName: string;
  course: string;
  completionDate: string; // ISO
  grade: string;
  status: "valid" | "revoked";
}

/**
 * Seed certificates so the public verification portal is functional in dev.
 * In production this is replaced by a lookup against the `certificates` collection.
 */
export const certificates: Certificate[] = [
  {
    number: "IICE-2025-FSWD-00184",
    studentName: "Ananya Mishra",
    course: "Full-Stack Web Development",
    completionDate: "2025-11-20",
    grade: "A+",
    status: "valid",
  },
  {
    number: "IICE-2025-DSML-00231",
    studentName: "Rohit Sahoo",
    course: "Data Science & Machine Learning",
    completionDate: "2025-12-04",
    grade: "A",
    status: "valid",
  },
  {
    number: "IICE-2024-UIUX-00097",
    studentName: "Priya Patnaik",
    course: "UI/UX & Product Design",
    completionDate: "2024-09-15",
    grade: "A+",
    status: "valid",
  },
  {
    number: "IICE-2025-CLDO-00302",
    studentName: "Sourav Behera",
    course: "Cloud & DevOps Engineering",
    completionDate: "2025-10-28",
    grade: "A",
    status: "valid",
  },
  {
    number: "IICE-2025-DMGR-00415",
    studentName: "Meghna Das",
    course: "Digital Marketing & Growth",
    completionDate: "2025-08-12",
    grade: "B+",
    status: "valid",
  },
  {
    number: "IICE-2024-FSWD-00061",
    studentName: "Pratik Mishra",
    course: "Full-Stack Web Development",
    completionDate: "2024-06-30",
    grade: "C",
    status: "revoked",
  },
];

export function findCertificate(number: string) {
  const normalized = number.trim().toUpperCase();
  return certificates.find((c) => c.number.toUpperCase() === normalized) ?? null;
}

export const certificateStatusMeta = {
  valid: { label: "Valid", badge: "bg-success/12 text-success", dot: "bg-success" },
  revoked: { label: "Revoked", badge: "bg-destructive/12 text-destructive", dot: "bg-destructive" },
} as const;

/** Derive a short course code (e.g. "Full-Stack Web Development" → "FSWD"). */
export function courseCode(title: string) {
  const code = title
    .replace(/[^a-zA-Z ]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 4);
  return code.padEnd(2, "X");
}
