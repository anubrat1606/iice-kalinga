import { NextResponse } from "next/server";
import { guard } from "@/lib/auth/guard";
import { STAFF_ROLES } from "@/lib/auth/rbac";
import { isDbConfigured, connectDB } from "@/lib/db/mongoose";
import { getBatch } from "@/data/programs";

export const runtime = "nodejs";

function dayDate(dateStr: string) {
  // Normalise to midnight UTC so the {student,course,date} unique index dedupes per day.
  return new Date(`${dateStr}T00:00:00.000Z`);
}
function dayRange(dateStr: string) {
  const start = dayDate(dateStr);
  const end = new Date(start);
  end.setUTCHours(23, 59, 59, 999);
  return { start, end };
}
const today = () => new Date().toISOString().slice(0, 10);

/** GET /api/attendance?batch=<id>&date=YYYY-MM-DD → roster + each student's status for that day. */
export async function GET(req: Request) {
  const { response } = await guard(STAFF_ROLES);
  if (response) return response;
  if (!isDbConfigured()) {
    return NextResponse.json({ ok: false, message: "Connect MONGODB_URL." }, { status: 503 });
  }

  const { searchParams } = new URL(req.url);
  const batchId = searchParams.get("batch") || "";
  const dateStr = searchParams.get("date") || today();
  const batch = getBatch(batchId);
  if (!batch) return NextResponse.json({ ok: false, message: "Unknown batch." }, { status: 400 });

  await connectDB();
  const { Student } = await import("@/models/Student");
  const { Attendance } = await import("@/models/Attendance");

  const students = await Student.find({ batch: batchId }).sort({ name: 1 }).lean();
  const { start, end } = dayRange(dateStr);
  const records = await Attendance.find({
    student: { $in: students.map((s: any) => s._id) },
    course: batch.courseTitle,
    date: { $gte: start, $lte: end },
  }).lean();
  const byStudent = new Map(records.map((r: any) => [String(r.student), r.status]));

  const roster = students.map((s: any) => ({
    id: String(s._id),
    studentId: s.studentId,
    name: s.name,
    roll: s.studentId,
    status: (byStudent.get(String(s._id)) as string) ?? "present",
    saved: byStudent.has(String(s._id)),
  }));

  return NextResponse.json({ ok: true, batch, date: dateStr, roster });
}

/** POST /api/attendance { batch, date, records:[{student,status}] } → upsert per student. */
export async function POST(req: Request) {
  const { user, response } = await guard(STAFF_ROLES);
  if (response) return response;
  if (!isDbConfigured()) {
    return NextResponse.json({ ok: false, message: "Connect MONGODB_URL to save attendance." }, { status: 503 });
  }

  const body = await req.json().catch(() => null);
  const batchId: string = body?.batch || "";
  const dateStr: string = body?.date || "";
  const records: Array<{ student: string; status: string }> = Array.isArray(body?.records) ? body.records : [];
  const batch = getBatch(batchId);
  if (!batch || !dateStr || !records.length) {
    return NextResponse.json({ ok: false, message: "Invalid request." }, { status: 400 });
  }

  await connectDB();
  const { Attendance } = await import("@/models/Attendance");
  const { writeAudit } = await import("@/models/AuditLog");

  const date = dayDate(dateStr);
  const ops = records.map((r) => ({
    updateOne: {
      filter: { student: r.student, course: batch.courseTitle, date },
      update: { $set: { batch: batchId, status: r.status, markedBy: user.name } },
      upsert: true,
    },
  }));
  const res = await Attendance.bulkWrite(ops);
  await writeAudit({ actor: user.name, role: user.role, action: "update", target: `Attendance · ${batch.label} · ${dateStr}` });

  return NextResponse.json({
    ok: true,
    count: records.length,
    upserted: res.upsertedCount,
    modified: res.modifiedCount,
  });
}
