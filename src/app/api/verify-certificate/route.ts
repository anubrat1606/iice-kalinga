import { NextResponse } from "next/server";
import { getCertificate } from "@/lib/certificate";

export const runtime = "nodejs";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const number = searchParams.get("number")?.trim();

  if (!number) {
    return NextResponse.json({ ok: false, message: "Certificate number is required." }, { status: 400 });
  }

  const cert = await getCertificate(number);
  if (!cert) {
    return NextResponse.json({ ok: true, found: false });
  }

  return NextResponse.json({ ok: true, found: true, certificate: cert });
}
