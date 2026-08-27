import { NextResponse } from "next/server";
import { getCourseBySlug } from "@/lib/courses";

export const runtime = "nodejs";

const env = (k: string) => process.env[k]?.trim() || "";

export async function POST(req: Request) {
  let body: { slug?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, message: "Invalid request." }, { status: 400 });
  }

  const course = body.slug ? await getCourseBySlug(body.slug) : undefined;
  if (!course) {
    return NextResponse.json({ ok: false, message: "Course not found." }, { status: 404 });
  }

  const amount = course.fees * 100; // paise
  const keyId = env("RAZORPAY_KEY_ID");
  const keySecret = env("RAZORPAY_KEY_SECRET");
  const receipt = `rcpt_${course.slug.slice(0, 18)}_${Math.random().toString(36).slice(2, 8)}`;

  // ── Live mode: create a real Razorpay order ──
  if (keyId && keySecret) {
    try {
      const res = await fetch("https://api.razorpay.com/v1/orders", {
        method: "POST",
        headers: {
          Authorization: `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString("base64")}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ amount, currency: "INR", receipt, notes: { course: course.title } }),
      });
      const order = await res.json();
      if (!res.ok) return NextResponse.json({ ok: false, message: "Could not create order." }, { status: 502 });
      return NextResponse.json({ ok: true, demo: false, orderId: order.id, amount, currency: "INR", keyId, course: course.title });
    } catch {
      return NextResponse.json({ ok: false, message: "Payment service unavailable." }, { status: 503 });
    }
  }

  // ── Demo mode: simulated order (no Razorpay keys) ──
  return NextResponse.json({
    ok: true,
    demo: true,
    orderId: `order_demo_${Math.random().toString(36).slice(2, 12)}`,
    amount,
    currency: "INR",
    course: course.title,
  });
}
