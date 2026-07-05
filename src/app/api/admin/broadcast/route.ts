import { NextResponse } from "next/server";
import { guard } from "@/lib/auth/guard";
import { ADMIN_ROLES } from "@/lib/auth/rbac";
import { isDbConfigured, connectDB } from "@/lib/db/mongoose";
import { resolveRecipients, sendBroadcast, type BroadcastChannel, type Session } from "@/lib/broadcast";

export const runtime = "nodejs";

/** Preview: how many active students match the course + session filter. */
export async function GET(req: Request) {
  const { response } = await guard(ADMIN_ROLES);
  if (response) return response;
  if (!isDbConfigured()) {
    return NextResponse.json({ ok: false, message: "Connect MONGODB_URL to load recipients." }, { status: 503 });
  }
  const url = new URL(req.url);
  const course = url.searchParams.get("course") || "all";
  const session = (url.searchParams.get("session") || "all") as Session;

  await connectDB();
  const recipients = await resolveRecipients({ course, session });
  return NextResponse.json({
    ok: true,
    count: recipients.length,
    withEmail: recipients.filter((r) => r.email).length,
    withPhone: recipients.filter((r) => r.phone).length,
    sample: recipients.slice(0, 8).map((r) => r.name),
  });
}

/** Send an announcement to the targeted audience. */
export async function POST(req: Request) {
  const { user, response } = await guard(ADMIN_ROLES);
  if (response) return response;
  if (!isDbConfigured()) {
    return NextResponse.json({ ok: false, message: "Connect MONGODB_URL to send messages." }, { status: 503 });
  }

  const body = await req.json().catch(() => null);
  const course = String(body?.course || "all");
  const session = (String(body?.session || "all") as Session);
  const channel = (String(body?.channel || "both") as BroadcastChannel);
  const subject = String(body?.subject || "").slice(0, 160);
  const message = String(body?.message || "").trim();
  if (message.length < 3) {
    return NextResponse.json({ ok: false, message: "Message is too short." }, { status: 400 });
  }
  if (message.length > 1500) {
    return NextResponse.json({ ok: false, message: "Message is too long (1500 char max)." }, { status: 400 });
  }

  await connectDB();
  const recipients = await resolveRecipients({ course, session });
  if (!recipients.length) {
    return NextResponse.json({ ok: true, sent: 0, total: 0, message: "No students match that audience." });
  }

  const results = await sendBroadcast(recipients, { channel, subject, message });
  const sent = results.filter((r) => r.sms || r.email).length;

  const { writeAudit } = await import("@/models/AuditLog");
  await writeAudit({
    actor: user.name,
    role: user.role,
    action: "notify",
    target: `Broadcast · ${sent}/${recipients.length} · ${course === "all" ? "all courses" : course}${session !== "all" ? ` (${session})` : ""} · ${channel}`,
  });

  return NextResponse.json({ ok: true, sent, total: recipients.length });
}
