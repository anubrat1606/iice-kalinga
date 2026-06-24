import { NextResponse } from "next/server";
import { isEmail, isFilled } from "@/lib/validation";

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

  // Phase 2: persist as a support ticket + notify the team inbox.
  return NextResponse.json({
    ok: true,
    message: "Thanks for reaching out — we'll reply within one business day.",
  });
}
