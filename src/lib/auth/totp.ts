import crypto from "crypto";

/**
 * RFC 6238 TOTP verification (SHA-1, 6 digits, 30s period) — matches the
 * otpauth URI generated in /api/admin/2fa/setup and standard authenticator apps
 * (Google Authenticator, Authy, 1Password). No external dependency.
 */

const BASE32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

function base32Decode(input: string): Buffer {
  const clean = input.replace(/=+$/, "").toUpperCase().replace(/\s/g, "");
  let bits = 0;
  let value = 0;
  const out: number[] = [];
  for (const ch of clean) {
    const idx = BASE32.indexOf(ch);
    if (idx === -1) continue;
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      out.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }
  return Buffer.from(out);
}

function hotp(secret: Buffer, counter: number): string {
  const buf = Buffer.alloc(8);
  buf.writeUInt32BE(Math.floor(counter / 0x1_0000_0000), 0);
  buf.writeUInt32BE(counter >>> 0, 4);
  const hmac = crypto.createHmac("sha1", secret).update(buf).digest();
  const offset = hmac[hmac.length - 1] & 0xf;
  const code =
    ((hmac[offset] & 0x7f) << 24) |
    ((hmac[offset + 1] & 0xff) << 16) |
    ((hmac[offset + 2] & 0xff) << 8) |
    (hmac[offset + 3] & 0xff);
  return (code % 1_000_000).toString().padStart(6, "0");
}

/**
 * Verify a 6-digit code against a base32 secret. Checks the current 30s window
 * plus `window` steps either side to tolerate clock drift.
 */
export function verifyTotp(
  secretBase32: string,
  token: string,
  opts?: { window?: number; period?: number; now?: number },
): boolean {
  const cleaned = (token || "").replace(/\D/g, "");
  if (cleaned.length !== 6) return false;
  const secret = base32Decode(secretBase32);
  if (!secret.length) return false;

  const window = opts?.window ?? 1;
  const period = opts?.period ?? 30;
  const now = opts?.now ?? Date.now();
  const counter = Math.floor(now / 1000 / period);

  for (let i = -window; i <= window; i++) {
    if (hotp(secret, counter + i) === cleaned) return true;
  }
  return false;
}

/** Current TOTP code for a secret — used in tests/dev to drive the verify flow. */
export function generateTotp(secretBase32: string, opts?: { period?: number; now?: number }): string {
  const secret = base32Decode(secretBase32);
  const period = opts?.period ?? 30;
  const now = opts?.now ?? Date.now();
  return hotp(secret, Math.floor(now / 1000 / period));
}
