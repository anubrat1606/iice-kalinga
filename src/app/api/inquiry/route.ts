import { NextResponse } from "next/server";
import { validateInquiry, type InquiryInput } from "@/lib/validation";
import {
  adminNotifyEmails,
  adminNotifyPhones,
  adminWhatsAppNumbers,
  sendEmail,
  sendSMS,
  sendWhatsApp,
} from "@/lib/notifications";
import { adminInquiryEmail } from "@/lib/email/templates";
import { isDbConfigured, connectDB } from "@/lib/db/mongoose";
import { courses } from "@/data/courses";

export const runtime = "nodejs";

/** Lightweight in-memory rate limit: 5 submissions / 10 min / IP. */
const HITS = new Map<string, { count: number; reset: number }>();
const LIMIT = 5;
const WINDOW = 10 * 60 * 1000;

function rateLimited(ip: string) {
  const now = Date.now();
  const entry = HITS.get(ip);
  if (!entry || now > entry.reset) {
    HITS.set(ip, { count: 1, reset: now + WINDOW });
    return false;
  }
  entry.count += 1;
  return entry.count > LIMIT;
}

function generateLeadId() {
  const d = new Date();
  const stamp = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(
    d.getDate(),
  ).padStart(2, "0")}`;
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `LD-${stamp}-${rand}`;
}

export async function POST(req: Request) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "anonymous";

  if (rateLimited(ip)) {
    return NextResponse.json(
      { ok: false, message: "Too many requests. Please try again shortly." },
      { status: 429 },
    );
  }

  let body: Partial<InquiryInput>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, message: "Invalid request body." }, { status: 400 });
  }

  const { valid, errors } = validateInquiry(body);
  if (!valid) {
    return NextResponse.json({ ok: false, errors }, { status: 400 });
  }

  const data = body as InquiryInput;
  const leadId = generateLeadId();
  const createdAt = new Date();

  // The lead's "value" is the deal size for pipeline totals — use the real fee
  // of the course they inquired about, so it's never left at the ₹0 default.
  const matchedCourse = courses.find((c) => c.title === data.course);
  const value = matchedCourse?.fees ?? 0;

  // Persist as a `leads` document (status: "new") so the inquiry shows up in the
  // admin CRM. Never block the visitor's response on a DB hiccup.
  if (isDbConfigured()) {
    try {
      await connectDB();
      const { Lead } = await import("@/models/Lead");
      await Lead.create({
        leadId,
        name: data.name,
        phone: data.phone,
        email: data.email,
        city: data.city,
        course: data.course,
        status: "new",
        source: "Website",
        value,
        events: [{ type: "created", text: `Inquiry submitted via website${data.message ? ` — "${data.message}"` : ""}`, by: "System" }],
      });
    } catch (e) {
      console.error("[inquiry] lead persist failed:", (e as Error).message);
    }
  }

  const adminMessage = [
    "🎓 *NEW STUDENT INQUIRY*",
    "",
    `*Name:* ${data.name}`,
    `*Phone:* ${data.phone}`,
    `*Email:* ${data.email}`,
    `*Course:* ${data.course}`,
    `*City:* ${data.city}`,
    data.message ? `*Message:* ${data.message}` : "",
    "",
    `*Time:* ${createdAt.toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}`,
    `*Lead ID:* ${leadId}`,
  ]
    .filter(Boolean)
    .join("\n");

  const studentReply = `Hi ${data.name}, thank you for your interest in ${data.course} at IICE Kalinga! A counsellor will reach out shortly. Your reference ID is ${leadId}.`;

  // Plain-text SMS version of the admin alert (no markdown).
  const adminSms = `New IICE inquiry — ${data.name}, ${data.phone}, ${data.course} (${data.city}). Lead ${leadId}.`;
  const adminEmail = adminInquiryEmail({ ...data, leadId, kind: "inquiry" });

  // Fire notifications without blocking the user response on any single failure.
  // Admin gets WhatsApp + SMS (→ 7842548556) + email (→ anubrat2007@gmail.com);
  // the student gets an auto-acknowledgement on every available channel.
  await Promise.allSettled([
    // Admin alerts
    ...adminWhatsAppNumbers().map((num) => sendWhatsApp(num, adminMessage)),
    ...adminNotifyPhones().map((num) => sendSMS(num, adminSms)),
    ...adminNotifyEmails().map((addr) => sendEmail(addr, adminEmail.subject, adminEmail.html)),
    // Student auto-reply
    sendWhatsApp(data.phone, studentReply),
    sendSMS(data.phone, studentReply),
    sendEmail(
      data.email,
      "We received your inquiry — IICE Kalinga",
      `<p>${studentReply}</p>`,
    ),
  ]);

  return NextResponse.json({
    ok: true,
    leadId,
    status: "new",
    createdAt: createdAt.toISOString(),
    message: "Inquiry received. Our team will contact you soon.",
  });
}
