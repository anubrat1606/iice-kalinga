import { NextResponse } from "next/server";
import { isDbConfigured, connectDB } from "@/lib/db/mongoose";
import { verifyActionToken } from "@/lib/auth/tokens";

export const runtime = "nodejs";

export async function POST(req: Request) {
  let body: { token?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, message: "Invalid request." }, { status: 400 });
  }

  if (!body.token) {
    return NextResponse.json({ ok: false, message: "Missing verification token." }, { status: 400 });
  }

  const email = await verifyActionToken(body.token, "verify-email");
  if (!email) {
    return NextResponse.json({ ok: false, message: "This verification link is invalid or has expired." }, { status: 400 });
  }

  if (isDbConfigured()) {
    try {
      await connectDB();
      const { User } = await import("@/models/User");
      await User.updateOne({ email }, { $set: { emailVerified: true } });
      return NextResponse.json({ ok: true, message: "Your email has been verified.", email });
    } catch {
      return NextResponse.json({ ok: false, message: "Service unavailable. Please try again." }, { status: 503 });
    }
  }

  // Demo mode — token verified; persistence activates once MONGODB_URL is set.
  return NextResponse.json({ ok: true, message: "Your email has been verified.", email });
}
