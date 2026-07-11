import { getActiveSession } from "@/lib/auth/session";
import { isDbConfigured, connectDB } from "@/lib/db/mongoose";

export interface StudentPayment {
  paymentId: string;
  amount: number;
  type: string;
  method: string;
  status: string;
  date: string;
}

export interface StudentAttendanceRecord {
  course: string;
  date: string;
  status: "present" | "absent" | "late";
}

export interface SessionStudent {
  id: string; // MongoDB _id — use this for querying other collections referencing Student
  studentId: string; // human-readable roll number (e.g. "STU-5850")
  name: string;
  email: string;
  phone: string;
  city: string;
  course: string;
  courses: string[];
  batch: string;
  status: string;
  attendance: number;
  feesTotal: number;
  feesPaid: number;
  payments: StudentPayment[];
  attendanceRecords: StudentAttendanceRecord[];
  installments: { id: string; label: string; amount: number; dueDate: string; status: string; paidDate?: string }[];
}

/**
 * Resolve the logged-in student's real DB record (profile + payments + attendance).
 * Returns null when there's no student session, no DB, or no linked Student —
 * callers fall back to demo content so the portal never breaks.
 */
export async function getSessionStudent(): Promise<SessionStudent | null> {
  const session = await getActiveSession();
  if (!session || session.role !== "student") return null;
  if (!isDbConfigured()) return null;

  await connectDB();
  const { Student } = await import("@/models/Student");
  const { Payment } = await import("@/models/Payment");
  const { Attendance } = await import("@/models/Attendance");

  const student: any = await Student.findOne({
    $or: [{ user: session.sub }, { email: session.email }],
  }).lean();
  if (!student) return null;

  const [pays, atts] = await Promise.all([
    Payment.find({ student: student._id }).sort({ createdAt: -1 }).limit(100).lean(),
    Attendance.find({ student: student._id }).sort({ date: -1 }).limit(200).lean(),
  ]);

  return {
    id: String(student._id),
    studentId: student.studentId,
    name: student.name,
    email: student.email,
    phone: student.phone || "",
    city: student.city || "",
    course: student.course || "",
    courses: Array.isArray(student.courses) && student.courses.length ? student.courses : [student.course].filter(Boolean),
    batch: student.batch || "",
    status: student.status || "active",
    attendance: typeof student.attendance === "number" ? student.attendance : 100,
    feesTotal: student.feesTotal || 0,
    feesPaid: student.feesPaid || 0,
    payments: (pays as any[]).map((p) => ({
      paymentId: p.paymentId,
      amount: p.amount || 0,
      type: p.type || "payment",
      method: p.method || "—",
      status: p.status || "success",
      date: p.date || (p.createdAt ? new Date(p.createdAt).toISOString().slice(0, 10) : ""),
    })),
    attendanceRecords: (atts as any[]).map((a) => ({
      course: a.course || "",
      date: a.date ? new Date(a.date).toISOString().slice(0, 10) : "",
      status: a.status || "present",
    })),
    installments: ((student.installments as any[]) || []).map((i) => ({
      id: String(i.id ?? ""),
      label: i.label || "",
      amount: i.amount || 0,
      dueDate: i.dueDate || "",
      status: i.status || "pending",
      paidDate: i.paidDate,
    })),
  };
}
