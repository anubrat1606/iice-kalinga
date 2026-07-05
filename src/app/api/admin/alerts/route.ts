import { NextResponse } from "next/server";
import { guard } from "@/lib/auth/guard";
import { ADMIN_ROLES } from "@/lib/auth/rbac";
import { isDbConfigured, connectDB } from "@/lib/db/mongoose";
import {
  computeAlerts,
  sendAlerts,
  DEFAULT_ATTENDANCE_THRESHOLD,
  type AlertChannel,
  type AlertKind,
} from "@/lib/alerts";

export const runtime = "nodejs";

/** Preview: who currently qualifies for a low-attendance or fee-due alert. */
export async function GET(req: Request) {
  const { response } = await guard(ADMIN_ROLES);
  if (response) return response;
  if (!isDbConfigured()) {
    return NextResponse.json({ ok: false, message: "Connect MONGODB_URL to scan students." }, { status: 503 });
  }
  const url = new URL(req.url);
  const threshold = Number(url.searchParams.get("threshold")) || DEFAULT_ATTENDANCE_THRESHOLD;

  await connectDB();
  const buckets = await computeAlerts(threshold);
  return NextResponse.json({ ok: true, ...buckets });
}

/** Send alerts to selected (or all qualifying) students. */
export async function POST(req: Request) {
  const { user, response } = await guard(ADMIN_ROLES);
  if (response) return response;
  if (!isDbConfigured()) {
    return NextResponse.json({ ok: false, message: "Connect MONGODB_URL to send alerts." }, { status: 503 });
  }

  const body = await req.json().catch(() => null);
  const kind = String(body?.kind || "") as AlertKind;
  const channel = (String(body?.channel || "both") as AlertChannel);
  const threshold = Number(body?.threshold) || DEFAULT_ATTENDANCE_THRESHOLD;
  const ids: string[] = Array.isArray(body?.ids) ? body.ids.map(String) : [];
  if (kind !== "attendance" && kind !== "fees") {
    return NextResponse.json({ ok: false, message: "kind must be 'attendance' or 'fees'." }, { status: 400 });
  }

  await connectDB();
  const buckets = await computeAlerts(threshold);
  let targets = kind === "attendance" ? buckets.lowAttendance : buckets.feesDue;
  if (ids.length) targets = targets.filter((t) => ids.includes(t.studentId));

  if (!targets.length) {
    return NextResponse.json({ ok: true, sent: 0, results: [], message: "No matching students to alert." });
  }

  const results = await sendAlerts(kind, targets, channel, threshold);
  const sent = results.filter((r) => r.sms || r.email).length;

  const { writeAudit } = await import("@/models/AuditLog");
  await writeAudit({
    actor: user.name,
    role: user.role,
    action: "notify",
    target: `${kind} alert · ${sent}/${targets.length} students · ${channel}`,
  });

  return NextResponse.json({ ok: true, sent, total: targets.length, results });
}
