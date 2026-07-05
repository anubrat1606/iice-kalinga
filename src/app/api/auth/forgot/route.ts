import { NextResponse } from "next/server";
import { isEmail } from "@/lib/validation";
import { isDbConfigured, connectDB } from "@/lib/db/mongoose";
import { signActionToken } from "@/lib/auth/tokens";
import { sendEmail } from "@/lib/notifications";
import { resetPasswordEmail } from "@/lib/email/templates";
import { rateLimit, clientIp } from "@/lib/rate-limit";

export const runtime = "nodejs";

const GENERIC = "If an account exists for that email, a reset link is on its way.";

export async function POST(req: Request) {
  // Throttle reset-email requests: 5 / 15 min / IP (prevents email bombing).
  const limited = rateLimit(`forgot:${clientIp(req)}`, 5, 15 * 60 * 1000);
  if (!limited.ok) {
    return NextResponse.json({ ok: true, message: GENERIC }, { status: 200 });
  }

  let body: { email?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, message: "Invalid request." }, { status: 400 });
  }

  const email = (body.email || "").trim().toLowerCase();
  if (!isEmail(email)) {
    return NextResponse.json({ ok: false, message: "Enter a valid email address." }, { status: 400 });
  }

  // In DB mode only issue a token if the account exists; in demo mode there's no
  // real user store, so we always issue (the flow stays testable). Either way the
  // response is identical so we never leak which emails are registered.
  let shouldSend = true;
  if (isDbConfigured()) {
    try {
      await connectDB();
      const { User } = await import("@/models/User");
      shouldSend = !!(await User.findOne({ email }).select("_id"));
    } catch {
      // Swallow — never leak infrastructure errors on this endpoint.
    }
  }

  const result: { ok: true; message: string; devLink?: string } = { ok: true, message: GENERIC };

  if (shouldSend) {
    const token = await signActionToken(email, "reset", "30m");
    const link = `${new URL(req.url).origin}/reset-password?token=${token}`;
    const mail = resetPasswordEmail(link);
    const sent = await sendEmail(email, mail.subject, mail.html);
    // No SMTP configured (sent.skipped) + non-production → surface the link so the
    // reset flow can be completed without a mail server. Never exposed in prod.
    if (sent.skipped && process.env.NODE_ENV !== "production") {
      result.devLink = link;
    }
  }

  return NextResponse.json(result);
}
