import { prisma } from "@/lib/db";
import { signSessionToken, verifyMagicLinkToken } from "./jwt";

type MagicLinkAdmin = { id: string; name: string; email: string; status: string };

export type MagicLinkResult =
  | { ok: true; admin: MagicLinkAdmin }
  | { ok: false; error: string; admin?: MagicLinkAdmin };

/** Checks signature, expiry, account status and that the link has not been used. */
export async function checkMagicLink(token: string): Promise<MagicLinkResult> {
  const claims = await verifyMagicLinkToken(token);
  if (!claims) {
    return { ok: false, error: "This sign-in link is invalid or has expired. Request a new one." };
  }

  const admin = await prisma.adminUser.findUnique({ where: { id: claims.sub } });
  if (!admin) {
    return { ok: false, error: "This sign-in link is invalid or has expired. Request a new one." };
  }
  if (admin.status === "DISABLED") {
    return { ok: false, error: "This administrator account has been disabled.", admin };
  }
  if (admin.lastLoginAt && admin.lastLoginAt.getTime() >= claims.issuedAt) {
    return { ok: false, error: "This sign-in link has already been used. Request a new one.", admin };
  }

  return { ok: true, admin };
}

/**
 * Marks the link as used (atomically, so it can only succeed once), activates invited
 * admins and returns a session token.
 */
export async function redeemMagicLink(
  token: string,
): Promise<
  | { ok: true; sessionToken: string; admin: MagicLinkAdmin }
  | { ok: false; error: string; admin?: MagicLinkAdmin }
> {
  const result = await checkMagicLink(token);
  if (!result.ok) return result;

  const claims = (await verifyMagicLinkToken(token))!;
  const { count } = await prisma.adminUser.updateMany({
    where: {
      id: result.admin.id,
      status: { in: ["ACTIVE", "INVITED"] },
      // In MongoDB a never-set field is "unset", which `null` alone does not match.
      OR: [
        { lastLoginAt: { isSet: false } },
        { lastLoginAt: null },
        { lastLoginAt: { lt: new Date(claims.issuedAt) } },
      ],
    },
    data: { lastLoginAt: new Date(), status: "ACTIVE" },
  });

  if (count !== 1) {
    return { ok: false, error: "This sign-in link has already been used. Request a new one.", admin: result.admin };
  }

  return { ok: true, sessionToken: await signSessionToken(result.admin), admin: result.admin };
}
