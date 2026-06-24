import { NextResponse } from "next/server";
import { guard } from "@/lib/auth/guard";
import { ADMIN_ROLES } from "@/lib/auth/rbac";
import { isDbConfigured, connectDB } from "@/lib/db/mongoose";
import { adminCourses as seed } from "@/data/admin-courses";

export const runtime = "nodejs";

export async function GET() {
  const { response } = await guard(ADMIN_ROLES);
  if (response) return response;

  if (isDbConfigured()) {
    await connectDB();
    const { Course } = await import("@/models/Course");
    const docs = await Course.find().sort({ createdAt: -1 }).limit(500).lean();
    return NextResponse.json({ ok: true, source: "db", courses: docs });
  }
  return NextResponse.json({ ok: true, source: "seed", courses: seed });
}

export async function POST(req: Request) {
  const { user, response } = await guard(ADMIN_ROLES);
  if (response) return response;
  if (!isDbConfigured()) {
    return NextResponse.json({ ok: false, message: "Connect MONGODB_URL to create courses." }, { status: 503 });
  }

  const body = await req.json().catch(() => null);
  if (!body?.title) {
    return NextResponse.json({ ok: false, message: "Course title is required." }, { status: 400 });
  }

  await connectDB();
  const { Course } = await import("@/models/Course");
  const { writeAudit } = await import("@/models/AuditLog");

  const slug = body.id || body.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const course = await Course.create({
    slug,
    title: body.title,
    category: body.category,
    thumbnail: body.thumbnail,
    fees: body.fees ?? 0,
    durationMonths: body.durationMonths ?? 1,
    enrollments: body.enrollments ?? 0,
    status: body.status || "draft",
  });
  await writeAudit({ actor: user.name, role: user.role, action: "create", target: `Course · ${course.title}` });
  return NextResponse.json({ ok: true, course }, { status: 201 });
}
