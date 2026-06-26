import { NextResponse } from "next/server";
import { guard } from "@/lib/auth/guard";
import { ADMIN_ROLES } from "@/lib/auth/rbac";
import { isDbConfigured, connectDB } from "@/lib/db/mongoose";

export const runtime = "nodejs";

/** Per-student attendance summary across all recorded sessions (present+late = attended). */
export async function GET() {
  const { response } = await guard(ADMIN_ROLES);
  if (response) return response;
  if (!isDbConfigured()) {
    return NextResponse.json({ ok: false, source: "none", rows: [] });
  }

  await connectDB();
  const { Attendance } = await import("@/models/Attendance");

  const rows = await Attendance.aggregate([
    {
      $group: {
        _id: "$student",
        total: { $sum: 1 },
        attended: { $sum: { $cond: [{ $in: ["$status", ["present", "late"]] }, 1, 0] } },
        present: { $sum: { $cond: [{ $eq: ["$status", "present"] }, 1, 0] } },
        late: { $sum: { $cond: [{ $eq: ["$status", "late"] }, 1, 0] } },
        absent: { $sum: { $cond: [{ $eq: ["$status", "absent"] }, 1, 0] } },
        lastDate: { $max: "$date" },
      },
    },
    { $lookup: { from: "students", localField: "_id", foreignField: "_id", as: "s" } },
    { $unwind: "$s" },
    {
      $project: {
        _id: 0,
        studentId: "$s.studentId",
        name: "$s.name",
        course: "$s.course",
        batch: "$s.batch",
        total: 1,
        present: 1,
        late: 1,
        absent: 1,
        lastDate: 1,
        pct: { $round: [{ $multiply: [{ $divide: ["$attended", "$total"] }, 100] }, 0] },
      },
    },
    { $sort: { pct: 1, name: 1 } },
  ]);

  return NextResponse.json({ ok: true, source: "db", rows });
}
