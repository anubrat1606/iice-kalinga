import { NextResponse } from "next/server";
import { validateInquiry, type InquiryInput } from "@/lib/validation";
import {
  adminWhatsAppNumbers,
  sendEmail,
  sendSMS,
  sendWhatsApp,
} from "@/lib/notifications";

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

  // Phase 2: persist as a `leads` document (status: "new") and create an
  // audit-log entry here. The response contract below stays unchanged.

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

  // Fire notifications without blocking the user response on any single failure.
  await Promise.allSettled([
    ...adminWhatsAppNumbers().map((num) => sendWhatsApp(num, adminMessage)),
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
