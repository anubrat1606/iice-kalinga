import { NextResponse } from "next/server";
import { getSessionFaculty } from "@/lib/faculty/session";
import { isDbConfigured, connectDB } from "@/lib/db/mongoose";
import { batchesForCourseTitle } from "@/data/programs";

export const runtime = "nodejs";

/** Real roster (with attendance + avg exam score) across the logged-in faculty's own courses. */
export async function GET() {
  const me = await getSessionFaculty();
  if (!me) return NextResponse.json({ ok: false, message: "Not signed in as faculty." }, { status: 401 });
  if (!isDbConfigured()) return NextResponse.json({ ok: false, message: "Connect MONGODB_URL." }, { status: 503 });

  await connectDB();
  const { Student } = await import("@/models/Student");
  const { Result } = await import("@/models/Result");

  const students = await Student.find({ course: { $in: me.courses }, status: "active" }).lean();
  const results = await Result.find({ student: { $in: students.map((s: any) => s._id) } }).lean();
  const scoresByStudent = new Map<string, number[]>();
  for (const r of results as any[]) {
    const key = String(r.student);
    const pct = r.totalMarks > 0 ? Math.round((r.marks / r.totalMarks) * 100) : 0;
    scoresByStudent.set(key, [...(scoresByStudent.get(key) ?? []), pct]);
  }

  const batches = me.courses.flatMap((title) => batchesForCourseTitle(title));
  const batchLabel = (course: string, batchId: string) =>
    batches.find((b) => b.courseTitle === course && b.id === batchId)?.label ?? batchId;

  const roster = students.map((s: any) => {
    const scores = scoresByStudent.get(String(s._id)) ?? [];
    const avgScore = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
    return {
      id: String(s._id),
      name: s.name,
      roll: s.studentId,
      batchId: s.batch,
      batchLabel: batchLabel(s.course, s.batch),
      attendance: s.attendance || 0,
      avgScore,
    };
  });

  return NextResponse.json({
    ok: true,
    batches: batches.map((b) => ({ id: b.id, label: b.label })),
    roster,
  });
}
