import { cache } from "react";
import { redirect } from "next/navigation";
import { hasPermission, type Permission } from "@/lib/permissions";
import { apiRequest, ApiRequestError } from "@/lib/api/client";
import type { Serialized } from "@/lib/api/types";
import type { AuthenticatedAdmin } from "@/lib/api/auth";
import { SESSION_COOKIE, SESSION_TTL_SECONDS } from "./jwt";

export { SESSION_COOKIE };

export const sessionCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: SESSION_TTL_SECONDS,
};

export type CurrentAdmin = Serialized<AuthenticatedAdmin>;

/** The signed-in admin as reported by the API (one request per render). */
export const getCurrentAdmin = cache(async (): Promise<CurrentAdmin | null> => {
  try {
    return await apiRequest<CurrentAdmin>("/auth/me");
  } catch (error) {
    if (error instanceof ApiRequestError && error.status === 401) return null;
    throw error;
  }
});

/** For pages and layouts. A stale or revoked cookie is cleared via /logout. */
export async function requireAdmin(): Promise<CurrentAdmin> {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/logout");
  return admin;
}

/** UI-level gate; the API enforces the same permission on every route. */
export async function requirePermission(permission: Permission): Promise<CurrentAdmin> {
  const admin = await requireAdmin();
  if (!hasPermission(admin.permissions, permission)) redirect("/admin?forbidden=1");
  return admin;
}
