import { NextResponse } from "next/server";
import crypto from "crypto";
import { guard } from "@/lib/auth/guard";
import { ADMIN_ROLES } from "@/lib/auth/rbac";
import { qrSvg } from "@/lib/certificate";

export const runtime = "nodejs";

const BASE32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

export async function GET() {
  const { user, response } = await guard(ADMIN_ROLES);
  if (response) return response;

  // Generate a base32 TOTP secret (Phase 2 verifies codes with a TOTP lib).
  const secret = Array.from(crypto.randomBytes(16))
    .map((b) => BASE32[b % 32])
    .join("");

  const issuer = process.env.TWO_FACTOR_ISSUER?.trim() || "IICE Kalinga";
  const label = encodeURIComponent(`${issuer}:${user.email}`);
  const otpauth = `otpauth://totp/${label}?secret=${secret}&issuer=${encodeURIComponent(issuer)}&algorithm=SHA1&digits=6&period=30`;
  const qr = await qrSvg(otpauth);

  return NextResponse.json({ ok: true, secret, otpauth, qr });
}
