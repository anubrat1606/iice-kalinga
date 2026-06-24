import { NextResponse } from "next/server";
import crypto from "crypto";
import { courses } from "@/data/courses";
import { isDbConfigured, connectDB } from "@/lib/db/mongoose";

export const runtime = "nodejs";

const env = (k: string) => process.env[k]?.trim() || "";

function genId(prefix: string) {
  const d = new Date();
  const stamp = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  return `${prefix}-${stamp}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
}

export async function POST(req: Request) {
  let body: { orderId?: string; paymentId?: string; signature?: string; slug?: string; name?: string; email?: string; demo?: boolean };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, message: "Invalid request." }, { status: 400 });
  }

  const course = courses.find((c) => c.slug === body.slug);
  if (!course) return NextResponse.json({ ok: false, message: "Course not found." }, { status: 404 });

  const keySecret = env("RAZORPAY_KEY_SECRET");

  // ── Live mode: verify the Razorpay signature ──
  if (keySecret && !body.demo) {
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
  }

  const enrollmentId = genId("ENR");
  const receiptNo = genId("RCP");

  // Persist when the database is configured.
  if (isDbConfigured()) {
    try {
      await connectDB();
      const { Payment } = await import("@/models/Payment");
      const { writeAudit } = await import("@/models/AuditLog");
      await Payment.create({
        paymentId: body.paymentId || receiptNo,
        studentName: body.name || "Guest",
        course: course.title,
        amount: course.fees,
        type: "payment",
        method: "Razorpay",
        status: "success",
        razorpayOrderId: body.orderId,
        razorpayPaymentId: body.paymentId,
      });
      await writeAudit({ actor: body.name || "Guest", action: "payment", target: `${course.title} · ₹${course.fees}` });
    } catch {
      // payment succeeded for the user even if persistence hiccups
    }
  }

  return NextResponse.json({
    ok: true,
    enrollmentId,
    receiptNo,
    course: course.title,
    amount: course.fees,
    paidAt: new Date().toISOString(),
  });
}
