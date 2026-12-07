/** Header that marks a request as coming from this app's own server (pages / server actions). */
export const INTERNAL_SECRET_HEADER = "x-admin-internal-secret";

export function internalSecret() {
  const secret = process.env.ADMIN_INTERNAL_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("ADMIN_INTERNAL_SECRET must be set to at least 32 characters");
  }
  return secret;
}

/** Browsers never have the secret, so they cannot call `/api/admin` directly. */
export function isInternalRequest(headers: Headers) {
  const provided = headers.get(INTERNAL_SECRET_HEADER);
  const expected = internalSecret();
  if (!provided || provided.length !== expected.length) return false;

  let diff = 0;
  for (let i = 0; i < expected.length; i++) diff |= provided.charCodeAt(i) ^ expected.charCodeAt(i);
  return diff === 0;
}
