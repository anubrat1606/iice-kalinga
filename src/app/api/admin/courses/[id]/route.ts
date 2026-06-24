import { NextResponse } from "next/server";
import { guard } from "@/lib/auth/guard";
import { ADMIN_ROLES } from "@/lib/auth/rbac";
import { isDbConfigured, connectDB } from "@/lib/db/mongoose";

export const runtime = "nodejs";

const EDITABLE = ["title", "category", "thumbnail", "fees", "durationMonths", "status"] as const;
const STATUSES = ["published", "draft", "archived"];

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { user, response } = await guard(ADMIN_ROLES);
  if (response) return response;
  if (!isDbConfigured()) {
    return NextResponse.json({ ok: false, message: "Connect MONGODB_URL to update courses." }, { status: 503 });
  }

  const { id } = await params;
  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ ok: false, message: "Invalid request." }, { status: 400 });

  await connectDB();
  const { Course } = await import("@/models/Course");
  const { writeAudit } = await import("@/models/AuditLog");

  const course = await Course.findOne({ slug: id });
  if (!course) return NextResponse.json({ ok: false, message: "Course not found." }, { status: 404 });

  if (body.action === "status") {
    if (!STATUSES.includes(body.value)) {
      return NextResponse.json({ ok: false, message: "Invalid status." }, { status: 400 });
    }
    const before = course.status;
    course.status = body.value;
    await course.save();
    const action = body.value === "archived" ? "publish" : "update";
    await writeAudit({ actor: user.name, role: user.role, action, target: `Course · ${course.title}`, field: "Status", before, after: body.value });
  } else {
    for (const k of EDITABLE) if (k in body) (course as any)[k] = body[k];
    await course.save();
    await writeAudit({ actor: user.name, role: user.role, action: "update", target: `Course · ${course.title}` });
  }

  return NextResponse.json({ ok: true, course });
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { user, response } = await guard(ADMIN_ROLES);
  if (response) return response;
  if (!isDbConfigured()) {
    return NextResponse.json({ ok: false, message: "Connect MONGODB_URL to delete courses." }, { status: 503 });
  }

  const { id } = await params;
  await connectDB();
  const { Course } = await import("@/models/Course");
  const { writeAudit } = await import("@/models/AuditLog");

  const course = await Course.findOneAndDelete({ slug: id });
  if (!course) return NextResponse.json({ ok: false, message: "Course not found." }, { status: 404 });
  await writeAudit({ actor: user.name, role: user.role, action: "delete", target: `Course · ${course.title}` });

  return NextResponse.json({ ok: true });
}
