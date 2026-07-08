import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE = "iice_session";

const secret = new TextEncoder().encode(
  process.env.JWT_SECRET?.trim() || "dev-insecure-secret-change-in-production",
);

export interface SessionPayload {
  sub: string; // user id
  email: string;
  role: string;
  name: string;
  sid?: string; // single-active-session id (matched against User.sessionId)
}

export async function signSession(payload: SessionPayload, expiresIn = "7d"): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(expiresIn)
    .sign(secret);
}

export async function verifySession(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, secret);
    return {
      sub: String(payload.sub),
      email: String(payload.email),
      role: String(payload.role),
      name: String(payload.name),
      sid: payload.sid ? String(payload.sid) : undefined,
    };
  } catch {
    return null;
  }
}
