import { NextResponse } from "next/server";
import { guard } from "@/lib/auth/guard";
import { ADMIN_ROLES } from "@/lib/auth/rbac";
import { isDbConfigured, connectDB } from "@/lib/db/mongoose";

export const runtime = "nodejs";

export async function PATCH(req: Request, { params }: { params: Promise<{ number: string }> }) {
  const { user, response } = await guard(ADMIN_ROLES);
  if (response) return response;
  if (!isDbConfigured()) {
    return NextResponse.json({ ok: false, message: "Connect MONGODB_URL to update certificates." }, { status: 503 });
  }

  const { number } = await params;
  const body = await req.json().catch(() => null);
  if (body?.action !== "status" || !["valid", "revoked"].includes(body.value)) {
    return NextResponse.json({ ok: false, message: "Invalid request." }, { status: 400 });
  }

  await connectDB();
  const { Certificate } = await import("@/models/Certificate");
  const { writeAudit } = await import("@/models/AuditLog");

  const cert = await Certificate.findOne({ number: decodeURIComponent(number) });
  if (!cert) return NextResponse.json({ ok: false, message: "Certificate not found." }, { status: 404 });

  const before = cert.status;
  cert.status = body.value;
  await cert.save();
  await writeAudit({ actor: user.name, role: user.role, action: "update", target: `Certificate · ${cert.number}`, field: "Status", before, after: body.value });

  return NextResponse.json({ ok: true, certificate: cert });
}
