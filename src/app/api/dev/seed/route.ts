import { NextResponse } from "next/server";
import { isDbConfigured, connectDB } from "@/lib/db/mongoose";
import { hashPassword } from "@/lib/auth/password";
import { demoUsers } from "@/data/demo-users";
import { leads as seedLeads } from "@/data/leads";
import { courses as seedCourses } from "@/data/courses";
import { exams as seedExams } from "@/data/admin-exams";
import { transactions as seedTxns } from "@/data/admin-finance";
import { students as seedStudents } from "@/data/admin-students";
import { certificates as seedCerts } from "@/data/certificates";
import { faculty as seedFaculty } from "@/data/admin-faculty";

export const runtime = "nodejs";

/**
 * Populates the database from the project's seed data. Guarded so it can't be
 * run against production without an explicit SEED_TOKEN.
 *   curl -X POST http://localhost:3000/api/dev/seed
 */
export async function POST(req: Request) {
  if (!isDbConfigured()) {
    return NextResponse.json({ ok: false, message: "Set MONGODB_URL before seeding." }, { status: 503 });
  }
  if (process.env.NODE_ENV === "production") {
    const token = req.headers.get("x-seed-token");
    if (!process.env.SEED_TOKEN || token !== process.env.SEED_TOKEN) {
      return NextResponse.json({ ok: false, message: "Forbidden." }, { status: 403 });
    }
  }

  await connectDB();
  const { User } = await import("@/models/User");
  const { Lead } = await import("@/models/Lead");
  const { Course } = await import("@/models/Course");
  const { Exam } = await import("@/models/Exam");
  const { Payment } = await import("@/models/Payment");
  const { Student } = await import("@/models/Student");
  const { Certificate } = await import("@/models/Certificate");
  const { Faculty } = await import("@/models/Faculty");

  // Users (demo accounts with hashed passwords)
  for (const u of demoUsers) {
    await User.updateOne(
      { email: u.email },
      { $setOnInsert: { name: u.name, email: u.email, role: u.role, passwordHash: await hashPassword(u.password), emailVerified: true } },
      { upsert: true },
    );
  }

  // Leads (drop relative-time strings; events default `at` to now)
  for (const l of seedLeads) {
    await Lead.updateOne(
      { leadId: l.id },
      {
        $set: {
          name: l.name, phone: l.phone, email: l.email, city: l.city, course: l.course,
          status: l.status, source: l.source, assignedTo: l.assignedTo, score: l.score, value: l.value,
          events: l.events.map((e) => ({ type: e.type, text: e.text, by: e.by })),
        },
      },
      { upsert: true },
    );
  }

  for (const c of seedCourses) {
    await Course.updateOne(
      { slug: c.slug },
      { $set: { title: c.title, stream: c.stream, category: c.category, description: c.summary, durationMonths: c.durationMonths, fees: c.fees, level: c.level, status: "published", enrollments: 0 } },
      { upsert: true },
    );
  }

  for (const e of seedExams) {
    await Exam.updateOne(
      { examId: e.id },
      { $set: { title: e.title, course: e.course, date: e.date, time: e.time, mode: e.mode, durationMins: e.durationMins, totalMarks: e.totalMarks, fee: e.fee, registrations: e.registrations, status: e.status } },
      { upsert: true },
    );
  }

  for (const t of seedTxns) {
    await Payment.updateOne(
      { paymentId: t.id },
      { $set: { studentName: t.student, course: t.course, amount: t.amount, type: t.type, method: t.method, status: t.status } },
      { upsert: true },
    );
  }

  for (const s of seedStudents) {
    await Student.updateOne(
      { studentId: s.id },
      { $set: { name: s.name, email: s.email, phone: s.phone, city: s.city, course: s.course, batch: s.batch, status: s.status, attendance: s.attendance, feesTotal: s.feesTotal, feesPaid: s.feesPaid, courses: s.courses } },
      { upsert: true },
    );
  }

  for (const c of seedCerts) {
    await Certificate.updateOne(
      { number: c.number },
      { $set: { studentName: c.studentName, course: c.course, completionDate: new Date(c.completionDate), grade: c.grade, status: c.status } },
      { upsert: true },
    );
  }

  // Faculty (linked to their User account by email, e.g. faculty@iice.dev)
  for (const f of seedFaculty) {
    const user = await User.findOne({ email: f.email });
    await Faculty.updateOne(
      { facultyId: f.id },
      { $set: { name: f.name, email: f.email, phone: f.phone, department: f.department, designation: f.designation, courses: f.courses, status: f.status, rating: f.rating, user: user?._id } },
      { upsert: true },
    );
  }

  const counts = {
    users: await User.countDocuments(),
    leads: await Lead.countDocuments(),
    courses: await Course.countDocuments(),
    exams: await Exam.countDocuments(),
    payments: await Payment.countDocuments(),
    students: await Student.countDocuments(),
    certificates: await Certificate.countDocuments(),
    faculty: await Faculty.countDocuments(),
  };

  return NextResponse.json({ ok: true, message: "Database seeded.", counts });
}
