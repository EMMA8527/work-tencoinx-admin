import { jwtVerify, SignJWT } from "jose";

export const SESSION_COOKIE = "tcx_admin_token";

const ISSUER = "tencoinx-admin";
const AUDIENCE = "tencoinx-admin";

export const SESSION_TTL_SECONDS = 60 * 60 * 8;
export const MAGIC_LINK_TTL_SECONDS = 60 * 15;
export const INVITE_TTL_SECONDS = 60 * 60 * 72;

type TokenType = "session" | "magic_link";

export interface SessionClaims {
  sub: string;
  email: string;
}

export interface MagicLinkClaims {
  sub: string;
  /** Issue time in ms; a link is rejected once the admin has signed in after it was issued. */
  issuedAt: number;
}

function secretKey() {
  const secret = process.env.ADMIN_JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("ADMIN_JWT_SECRET must be set to at least 32 characters");
  }
  return new TextEncoder().encode(secret);
}

async function sign(type: TokenType, subject: string, ttlSeconds: number, claims: Record<string, unknown>) {
  return new SignJWT({ ...claims, typ: type })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(subject)
    .setIssuer(ISSUER)
    .setAudience(AUDIENCE)
    .setIssuedAt()
    .setExpirationTime(`${ttlSeconds}s`)
    .sign(secretKey());
}

async function verify(token: string, type: TokenType) {
  try {
    const { payload } = await jwtVerify(token, secretKey(), {
      issuer: ISSUER,
      audience: AUDIENCE,
      algorithms: ["HS256"],
    });
    if (payload.typ !== type || typeof payload.sub !== "string") return null;
    return payload;
  } catch {
    return null;
  }
}

export function signSessionToken(admin: { id: string; email: string }) {
  return sign("session", admin.id, SESSION_TTL_SECONDS, { email: admin.email });
}

export async function verifySessionToken(token: string): Promise<SessionClaims | null> {
  const payload = await verify(token, "session");
  if (!payload || typeof payload.email !== "string") return null;
  return { sub: payload.sub!, email: payload.email };
}

export function signMagicLinkToken(adminId: string, ttlSeconds = MAGIC_LINK_TTL_SECONDS) {
  return sign("magic_link", adminId, ttlSeconds, { issuedAt: Date.now() });
}

export async function verifyMagicLinkToken(token: string): Promise<MagicLinkClaims | null> {
  const payload = await verify(token, "magic_link");
  if (!payload || typeof payload.issuedAt !== "number") return null;
  return { sub: payload.sub!, issuedAt: payload.issuedAt };
}
