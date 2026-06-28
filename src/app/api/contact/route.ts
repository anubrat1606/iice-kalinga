import { NextResponse } from "next/server";
import { isEmail, isFilled } from "@/lib/validation";
import { adminNotifyEmails, adminNotifyPhones, sendEmail, sendSMS } from "@/lib/notifications";
import { adminInquiryEmail } from "@/lib/email/templates";

export const runtime = "nodejs";

export async function POST(req: Request) {
  let body: Record<string, string>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, message: "Invalid request body." }, { status: 400 });
  }

  const errors: Record<string, string> = {};
  if (!isFilled(body.name)) errors.name = "Please enter your name.";
  if (!isEmail(body.email || "")) errors.email = "Enter a valid email address.";
  if (!isFilled(body.message) || (body.message ?? "").trim().length < 10)
    errors.message = "Please write at least a few words.";

  if (Object.keys(errors).length) {
    return NextResponse.json({ ok: false, errors }, { status: 400 });
  }

  // Notify the team inbox (email → anubrat2007@gmail.com, SMS → 7842548556).
  const refId = `MSG-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
  const alert = adminInquiryEmail({
    name: body.name,
    phone: body.phone || "—",
    email: body.email,
    course: body.subject || "General enquiry",
    message: body.message,
    leadId: refId,
    kind: "contact message",
  });
  const sms = `New IICE contact message from ${body.name} (${body.email}). Ref ${refId}.`;
  await Promise.allSettled([
    ...adminNotifyEmails().map((addr) => sendEmail(addr, alert.subject, alert.html)),
    ...adminNotifyPhones().map((num) => sendSMS(num, sms)),
  ]);

  return NextResponse.json({
    ok: true,
    message: "Thanks for reaching out — we'll reply within one business day.",
  });
}
