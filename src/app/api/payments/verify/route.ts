import { NextResponse } from "next/server";
import crypto from "crypto";
import { getCourseBySlug } from "@/lib/courses";
import { isDbConfigured, connectDB } from "@/lib/db/mongoose";

export const runtime = "nodejs";

const env = (k: string) => process.env[k]?.trim() || "";

function genId(prefix: string) {
  const d = new Date();
  const stamp = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  return `${prefix}-${stamp}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
}

export async function POST(req: Request) {
  let body: {
    orderId?: string;
    paymentId?: string;
    signature?: string;
    slug?: string;
    name?: string;
    email?: string;
    phone?: string;
    city?: string;
    demo?: boolean;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, message: "Invalid request." }, { status: 400 });
  }

  const course = body.slug ? await getCourseBySlug(body.slug) : undefined;
  if (!course) return NextResponse.json({ ok: false, message: "Course not found." }, { status: 404 });

  const name = String(body.name || "").trim();
  const email = String(body.email || "").trim().toLowerCase();
  const phone = String(body.phone || "").trim();
  if (name.length < 2 || !email) {
    return NextResponse.json({ ok: false, message: "Name and email are required to enrol." }, { status: 400 });
  }

  const keySecret = env("RAZORPAY_KEY_SECRET");

  // Hard guard: enrolment is ONLY ever granted on a genuinely verified payment.
  // With no gateway configured (or a "demo" request), we never enrol — otherwise
  // anyone could create a free account by hitting this endpoint.
  if (!keySecret || body.demo) {
    return NextResponse.json(
      { ok: false, message: "Online payment isn't enabled. Enrolment requires a confirmed payment." },
      { status: 503 },
    );
  }

  // ── Verify the Razorpay signature ──
  if (!body.orderId || !body.paymentId || !body.signature) {
    return NextResponse.json({ ok: false, message: "Missing payment details." }, { status: 400 });
  }
  const expected = crypto
    .createHmac("sha256", keySecret)
    .update(`${body.orderId}|${body.paymentId}`)
    .digest("hex");
  if (expected !== body.signature) {
    return NextResponse.json({ ok: false, message: "Payment verification failed." }, { status: 400 });
  }

  const enrollmentId = genId("ENR");
  const receiptNo = genId("RCP");
  const paidAt = new Date().toISOString();

  // Without a database we cannot issue a real login — payment is acknowledged but
  // the visitor is told their credentials will follow once accounts are live.
  if (!isDbConfigured()) {
    return NextResponse.json({
      ok: true,
      enrollmentId,
      receiptNo,
      course: course.title,
      amount: course.fees,
      paidAt,
      credentialsIssued: false,
      message: "Payment received. Your login details will be emailed shortly.",
    });
  }

  await connectDB();
  const { Payment } = await import("@/models/Payment");
  const { writeAudit } = await import("@/models/AuditLog");
  const { enrollStudent, sendCredentials } = await import("@/lib/enroll");
  const { generateReceiptBuffer } = await import("@/lib/receipt-pdf");

  // Record the payment.
  try {
    await Payment.create({
      paymentId: body.paymentId || receiptNo,
      studentName: name,
      course: course.title,
      amount: course.fees,
      type: "payment",
      method: "Razorpay",
      status: "success",
      date: paidAt.slice(0, 10),
      razorpayOrderId: body.orderId,
      razorpayPaymentId: body.paymentId,
    });
  } catch {
    // payment succeeded for the user even if persistence hiccups
  }

  // Create the student + portal account (idempotent on email).
  const enrolled = await enrollStudent({
    name,
    email,
    phone,
    city: String(body.city || ""),
    course: course.title,
    feesTotal: course.fees,
    feesPaid: course.fees,
  });

  // Receipt PDF → student email; SMS confirmation.
  let receiptBuffer: Buffer | null = null;
  try {
    receiptBuffer = await generateReceiptBuffer({
      receiptNo,
      studentName: name,
      roll: enrolled.studentId,
      course: course.title,
      particulars: `${course.title} — enrolment fee`,
      amount: course.fees,
      date: paidAt.slice(0, 10),
      method: "Razorpay",
      status: "PAID",
    });
  } catch {
    receiptBuffer = null;
  }

  if (enrolled.ok && enrolled.studentId && enrolled.rawPassword) {
    // New student → send credentials, then receipt by email/SMS.
    await sendCredentials({ name, email, phone, course: course.title, studentId: enrolled.studentId, rawPassword: enrolled.rawPassword });
    try {
      const { sendEmail, sendSMS } = await import("@/lib/notifications");
      const { formatINR } = await import("@/lib/utils");
      await Promise.allSettled([
        sendEmail(
          email,
          `Payment Receipt ${receiptNo} — IICE Kalinga`,
          `<p>Dear ${name},</p><p>We have received your payment of <strong>${formatINR(course.fees)}</strong> for <strong>${course.title}</strong>. Your official receipt is attached.</p><p>— IICE Kalinga · Bhilai, Chhattisgarh 490006</p>`,
          receiptBuffer ? [{ filename: `${receiptNo}.pdf`, content: receiptBuffer, contentType: "application/pdf" }] : undefined,
        ),
        phone ? sendSMS(phone, `IICE Kalinga: Payment of ${formatINR(course.fees)} received. Receipt No ${receiptNo}.`) : Promise.resolve(),
      ]);
    } catch {
      // non-fatal
    }
  }

  await writeAudit({ actor: name, action: "payment", target: `${course.title} · ₹${course.fees} · ${enrolled.studentId ?? "existing"}` });

  return NextResponse.json({
    ok: true,
    enrollmentId,
    receiptNo,
    course: course.title,
    amount: course.fees,
    paidAt,
    credentialsIssued: enrolled.ok,
    studentId: enrolled.studentId,
    password: enrolled.ok ? enrolled.rawPassword : undefined,
    duplicate: enrolled.duplicate ?? false,
    message: enrolled.duplicate
      ? "Payment received. An account already exists for this email — please log in or reset your password."
      : "Enrolment complete. Your login details have been sent.",
  });
}
