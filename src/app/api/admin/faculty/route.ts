import { NextResponse } from "next/server";
import { guard } from "@/lib/auth/guard";
import { ADMIN_ROLES } from "@/lib/auth/rbac";
import { isDbConfigured, connectDB } from "@/lib/db/mongoose";
import { faculty as seed } from "@/data/admin-faculty";

export const runtime = "nodejs";

export async function GET() {
  const { response } = await guard(ADMIN_ROLES);
  if (response) return response;

  if (isDbConfigured()) {
    await connectDB();
    const { Faculty } = await import("@/models/Faculty");
    const docs = await Faculty.find().sort({ createdAt: -1 }).limit(500).lean();
    return NextResponse.json({ ok: true, source: "db", faculty: docs });
  }
  return NextResponse.json({ ok: true, source: "seed", faculty: seed });
}

export async function POST(req: Request) {
  const { user, response } = await guard(ADMIN_ROLES);
  if (response) return response;
  if (!isDbConfigured()) {
    return NextResponse.json({ ok: false, message: "Connect MONGODB_URL to add faculty." }, { status: 503 });
  }

  const body = await req.json().catch(() => null);
  if (!body?.name || !body?.email) {
    return NextResponse.json({ ok: false, message: "Name and email are required." }, { status: 400 });
  }

  await connectDB();
  const { Faculty } = await import("@/models/Faculty");
  const { writeAudit } = await import("@/models/AuditLog");

  const member = await Faculty.create({
    facultyId: body.id || `FAC-${Math.floor(1000 + Math.random() * 8999)}`,
    name: body.name,
    email: body.email,
    phone: body.phone,
    department: body.department,
    designation: body.designation || "Faculty",
    courses: body.courses?.length ? body.courses : [],
    status: body.status || "active",
    rating: body.rating ?? 0,
  });
  await writeAudit({ actor: user.name, role: user.role, action: "create", target: `Faculty · ${member.name}` });
  return NextResponse.json({ ok: true, faculty: member }, { status: 201 });
}
