import { getActiveSession } from "@/lib/auth/session";
import { isDbConfigured, connectDB } from "@/lib/db/mongoose";

export interface SessionFaculty {
  id: string; // MongoDB _id — use for querying other collections referencing Faculty
  facultyId: string; // human-readable id (e.g. "FAC-1001")
  name: string;
  email: string;
  phone: string;
  department: string;
  designation: string;
  courses: string[];
  status: string;
  rating: number;
}

/**
 * Resolve the logged-in faculty member's real DB record. Returns null when
 * there's no faculty session, no DB, or no linked Faculty doc — callers fall
 * back to demo content so the portal never breaks.
 */
export async function getSessionFaculty(): Promise<SessionFaculty | null> {
  const session = await getActiveSession();
  if (!session || session.role !== "faculty") return null;
  if (!isDbConfigured()) return null;

  await connectDB();
  const { Faculty } = await import("@/models/Faculty");

  const faculty: any = await Faculty.findOne({
    $or: [{ user: session.sub }, { email: session.email }],
  }).lean();
  if (!faculty) return null;

  return {
    id: String(faculty._id),
    facultyId: faculty.facultyId,
    name: faculty.name,
    email: faculty.email,
    phone: faculty.phone || "",
    department: faculty.department || "",
    designation: faculty.designation || "",
    courses: Array.isArray(faculty.courses) ? faculty.courses : [],
    status: faculty.status || "active",
    rating: faculty.rating || 0,
  };
}
