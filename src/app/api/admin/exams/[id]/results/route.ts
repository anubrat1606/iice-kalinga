import { NextResponse } from "next/server";
import { guard } from "@/lib/auth/guard";
import { ADMIN_ROLES } from "@/lib/auth/rbac";
import { isDbConfigured, connectDB } from "@/lib/db/mongoose";

export const runtime = "nodejs";

function gradeFor(marks: number, total: number): string {
  const pct = total > 0 ? (marks / total) * 100 : 0;
  if (pct >= 90) return "A+";
  if (pct >= 75) return "A";
  if (pct >= 60) return "B+";
  if (pct >= 50) return "B";
  if (pct >= 40) return "C";
  return "F";
}

/** Roster for this exam's course, merged with any marks already saved. */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { response } = await guard(ADMIN_ROLES);
  if (response) return response;
  if (!isDbConfigured()) {
    return NextResponse.json({ ok: false, message: "Connect MONGODB_URL to view results." }, { status: 503 });
  }

  const { id } = await params;
  await connectDB();
  const { Exam } = await import("@/models/Exam");
  const { Student } = await import("@/models/Student");
  const { Result } = await import("@/models/Result");

  const exam = await Exam.findOne({ examId: id });
  if (!exam) return NextResponse.json({ ok: false, message: "Exam not found." }, { status: 404 });

  const [students, results] = await Promise.all([
    Student.find({ course: exam.course, status: "active" }).lean(),
    Result.find({ exam: exam._id }).lean(),
  ]);
  const byStudent = new Map(results.map((r: any) => [String(r.student), r]));

  const roster = students.map((s: any) => {
    const r = byStudent.get(String(s._id));
    return {
      studentId: String(s._id),
      roll: s.studentId,
      name: s.name,
      marks: r?.marks ?? 0,
      totalMarks: r?.totalMarks ?? exam.totalMarks,
      grade: r?.grade ?? gradeFor(r?.marks ?? 0, r?.totalMarks ?? exam.totalMarks),
      status: r?.status ?? "pending",
      saved: !!r,
    };
  });

  return NextResponse.json({ ok: true, published: exam.status === "published", roster });
}

/** Save/update one student's marks for this exam (upsert). */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { user, response } = await guard(ADMIN_ROLES);
  if (response) return response;
  if (!isDbConfigured()) {
    return NextResponse.json({ ok: false, message: "Connect MONGODB_URL to save results." }, { status: 503 });
  }

  const { id } = await params;
  const body = await req.json().catch(() => null);
  const studentId = String(body?.studentId || "");
  const marks = Number(body?.marks);
  if (!studentId || !Number.isFinite(marks) || marks < 0) {
    return NextResponse.json({ ok: false, message: "A valid studentId and marks are required." }, { status: 400 });
  }

  await connectDB();
  const { Exam } = await import("@/models/Exam");
  const { Student } = await import("@/models/Student");
  const { Result } = await import("@/models/Result");
  const { writeAudit } = await import("@/models/AuditLog");

  const exam = await Exam.findOne({ examId: id });
  if (!exam) return NextResponse.json({ ok: false, message: "Exam not found." }, { status: 404 });
  const student = await Student.findById(studentId);
  if (!student) return NextResponse.json({ ok: false, message: "Student not found." }, { status: 404 });

  const totalMarks = exam.totalMarks || 100;
  const cappedMarks = Math.min(marks, totalMarks);
  const grade = gradeFor(cappedMarks, totalMarks);
  const status = cappedMarks / totalMarks >= 0.4 ? "pass" : "fail";

  const result = await Result.findOneAndUpdate(
    { exam: exam._id, student: student._id },
    {
      $set: {
        studentName: student.name,
        roll: student.studentId,
        marks: cappedMarks,
        totalMarks,
        grade,
        status,
      },
    },
    { upsert: true, new: true },
  );

  await writeAudit({ actor: user.name, role: user.role, action: "update", target: `Result · ${student.name} · ${exam.title} · ${cappedMarks}/${totalMarks}` });
  return NextResponse.json({ ok: true, result: { roll: student.studentId, marks: cappedMarks, grade, status } });
}
