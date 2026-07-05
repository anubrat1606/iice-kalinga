import { NextResponse } from "next/server";
import { isDbConfigured, connectDB } from "@/lib/db/mongoose";
import { computeAlerts, sendAlerts, DEFAULT_ATTENDANCE_THRESHOLD } from "@/lib/alerts";

export const runtime = "nodejs";

/**
 * Scheduled alert run — call from Vercel Cron (or any scheduler) on a cadence,
 * e.g. weekly. Protected by CRON_SECRET: pass it as `Authorization: Bearer <secret>`
 * or `?key=<secret>`. Sends both low-attendance and fee-due alerts to everyone
 * who qualifies. No-ops safely (200) when alert channels aren't configured yet.
 */
export async function POST(req: Request) {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret) {
    return NextResponse.json({ ok: false, message: "CRON_SECRET not configured." }, { status: 503 });
  }
  const url = new URL(req.url);
  const provided =
    req.headers.get("authorization")?.replace(/^Bearer\s+/i, "").trim() ||
    url.searchParams.get("key") ||
    "";
  if (provided !== secret) {
    return NextResponse.json({ ok: false, message: "Forbidden." }, { status: 403 });
  }
  if (!isDbConfigured()) {
    return NextResponse.json({ ok: false, message: "Database not configured." }, { status: 503 });
  }

  const threshold = Number(url.searchParams.get("threshold")) || DEFAULT_ATTENDANCE_THRESHOLD;

  await connectDB();
  const buckets = await computeAlerts(threshold);
  const [att, fees] = await Promise.all([
    sendAlerts("attendance", buckets.lowAttendance, "both", threshold),
    sendAlerts("fees", buckets.feesDue, "both", threshold),
  ]);

  const { writeAudit } = await import("@/models/AuditLog");
  await writeAudit({
    actor: "System (cron)",
    role: "system",
    action: "notify",
    target: `Scheduled alerts · attendance ${att.length} · fees ${fees.length}`,
  });

  return NextResponse.json({
    ok: true,
    attendance: { matched: buckets.lowAttendance.length, dispatched: att.length },
    fees: { matched: buckets.feesDue.length, dispatched: fees.length },
  });
}

// Allow GET for simple scheduler/health pings using the same guard.
export async function GET(req: Request) {
  return POST(req);
}
