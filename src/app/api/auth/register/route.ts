import { NextResponse } from "next/server";
import { isEmail, isFilled, isPhone } from "@/lib/validation";
import { isDbConfigured, connectDB } from "@/lib/db/mongoose";
import { signActionToken } from "@/lib/auth/tokens";
import { sendEmail } from "@/lib/notifications";
import { verifyEmailEmail } from "@/lib/email/templates";
import { rateLimit, clientIp } from "@/lib/rate-limit";

export const runtime = "nodejs";

/** Issue + email a verification link. Returns a dev link when no SMTP is configured (non-prod only). */
async function issueVerification(email: string, origin: string): Promise<string | undefined> {
  const token = await signActionToken(email, "verify-email", "24h");
  const link = `${origin}/verify-email?token=${token}`;
  const mail = verifyEmailEmail(link);
  const sent = await sendEmail(email, mail.subject, mail.html);
  return sent.skipped && process.env.NODE_ENV !== "production" ? link : undefined;
}

export async function POST(req: Request) {
  // Throttle sign-ups: 5 / 15 min / IP (prevents mass account creation).
  const limited = rateLimit(`register:${clientIp(req)}`, 5, 15 * 60 * 1000);
  if (!limited.ok) {
    return NextResponse.json(
      { ok: false, message: "Too many sign-up attempts. Please try again shortly." },
      { status: 429, headers: { "Retry-After": String(limited.retryAfter) } },
    );
  }

  let body: Record<string, string>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, message: "Invalid request." }, { status: 400 });
  }

  const errors: Record<string, string> = {};
  if (!isFilled(body.name)) errors.name = "Please enter your full name.";
  if (!isEmail(body.email || "")) errors.email = "Enter a valid email address.";
  if (!isPhone(body.phone || "")) errors.phone = "Enter a valid 10-digit phone number.";
  if ((body.password || "").length < 8) errors.password = "Password must be at least 8 characters.";
  if (Object.keys(errors).length) {
    return NextResponse.json({ ok: false, errors }, { status: 400 });
  }

  const email = body.email.trim().toLowerCase();
  const origin = new URL(req.url).origin;
  const message = "Account created. Check your email to verify your address.";

  if (isDbConfigured()) {
    try {
      await connectDB();
      const { User } = await import("@/models/User");
      const { hashPassword } = await import("@/lib/auth/password");
      const { writeAudit } = await import("@/models/AuditLog");

      if (await User.findOne({ email })) {
        return NextResponse.json({ ok: false, errors: { email: "An account with this email already exists." } }, { status: 409 });
      }
      const user = await User.create({
        name: body.name.trim(),
        email,
        phone: body.phone.trim(),
        passwordHash: await hashPassword(body.password),
        role: "student",
      });
      await writeAudit({ actor: user.name, role: "student", action: "create", target: `User · ${email}` });
      const devLink = await issueVerification(email, origin);
      return NextResponse.json({ ok: true, message, devLink });
    } catch {
      return NextResponse.json({ ok: false, message: "Service unavailable. Please try again." }, { status: 503 });
    }
  }

  // Demo mode — validation passes; persistence activates once MONGODB_URL is set.
  const devLink = await issueVerification(email, origin);
  return NextResponse.json({ ok: true, message, devLink });
}
