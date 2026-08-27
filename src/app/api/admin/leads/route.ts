import { NextResponse } from "next/server";
import { guard } from "@/lib/auth/guard";
import { ADMIN_ROLES } from "@/lib/auth/rbac";
import { isDbConfigured, connectDB } from "@/lib/db/mongoose";
import { validateInquiry } from "@/lib/validation";
import { leads as seedLeads } from "@/data/leads";
import { getCourseByTitle } from "@/lib/courses";

export const runtime = "nodejs";

function generateLeadId() {
  const d = new Date();
  const stamp = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  return `LD-${stamp}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
}

export async function GET(req: Request) {
  const { response } = await guard(ADMIN_ROLES);
  if (response) return response;

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const q = searchParams.get("q")?.trim().toLowerCase();

  if (isDbConfigured()) {
    await connectDB();
    const { Lead } = await import("@/models/Lead");
    const filter: Record<string, unknown> = {};
    if (status && status !== "all") filter.status = status;
    if (q) {
      filter.$or = [
        { name: new RegExp(q, "i") },
        { email: new RegExp(q, "i") },
        { course: new RegExp(q, "i") },
      ];
    }
    const docs = await Lead.find(filter).sort({ createdAt: -1 }).limit(200).lean();
    return NextResponse.json({ ok: true, source: "db", leads: docs });
  }

  // Demo read-only (no MONGODB_URL)
  let list = seedLeads;
  if (status && status !== "all") list = list.filter((l) => l.status === status);
  if (q) {
    list = list.filter(
      (l) =>
        l.name.toLowerCase().includes(q) ||
        l.email.toLowerCase().includes(q) ||
        l.course.toLowerCase().includes(q),
    );
  }
  return NextResponse.json({ ok: true, source: "seed", leads: list });
}

export async function POST(req: Request) {
  const { user, response } = await guard(ADMIN_ROLES);
  if (response) return response;

  if (!isDbConfigured()) {
    return NextResponse.json(
      { ok: false, message: "Connect MONGODB_URL to persist new leads." },
      { status: 503 },
    );
  }

  let body: Record<string, string>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, message: "Invalid request." }, { status: 400 });
  }

  const { valid, errors } = validateInquiry(body);
  if (!valid) return NextResponse.json({ ok: false, errors }, { status: 400 });

  await connectDB();
  const { Lead } = await import("@/models/Lead");
  const { writeAudit } = await import("@/models/AuditLog");

  const matchedCourse = await getCourseByTitle(body.course);
  const lead = await Lead.create({
    leadId: generateLeadId(),
    name: body.name,
    phone: body.phone,
    email: body.email,
    city: body.city,
    course: body.course,
    status: "new",
    source: body.source || "Manual",
    value: matchedCourse?.fees ?? 0,
    events: [{ type: "created", text: "Lead created", by: user.name }],
  });
  await writeAudit({ actor: user.name, role: user.role, action: "create", target: `Lead · ${lead.name}` });

  return NextResponse.json({ ok: true, lead }, { status: 201 });
}
