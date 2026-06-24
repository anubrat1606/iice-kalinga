import { SignJWT, jwtVerify } from "jose";

/**
 * Short-lived, signed action tokens for stateless email flows (password reset,
 * email verification). Uses the same HS256 secret as the session — no DB row
 * required, so the flows work in demo mode too. Tokens carry a `purpose` claim
 * so a reset token can never be replayed as a verify token (or vice-versa).
 */

const secret = new TextEncoder().encode(
  process.env.JWT_SECRET?.trim() || "dev-insecure-secret-change-in-production",
);

export type ActionPurpose = "reset" | "verify-email";

export async function signActionToken(
  email: string,
  purpose: ActionPurpose,
  expiresIn = "30m",
): Promise<string> {
  return new SignJWT({ email: email.toLowerCase(), purpose })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(expiresIn)
    .sign(secret);
}

/** Returns the verified email if the token is valid for `purpose`, else null. */
export async function verifyActionToken(token: string, purpose: ActionPurpose): Promise<string | null> {
  try {
    const { payload } = await jwtVerify(token, secret);
    if (payload.purpose !== purpose || typeof payload.email !== "string") return null;
    return payload.email;
  } catch {
    return null;
  }
}
