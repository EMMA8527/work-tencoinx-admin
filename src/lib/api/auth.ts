import type { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { verifySessionToken } from "@/lib/auth/jwt";
import { ApiError } from "./errors";

export interface AuthenticatedAdmin {
  id: string;
  name: string;
  email: string;
  roleName: string;
  permissions: string[];
  lastLoginAt: Date | null;
  createdAt: Date;
}

/**
 * Verifies the session JWT forwarded as a bearer token and loads the admin.
 * Status and role are read fresh so disabled admins and role changes apply immediately.
 */
export async function authenticateRequest(req: NextRequest): Promise<AuthenticatedAdmin> {
  const header = req.headers.get("authorization");
  const token = header?.startsWith("Bearer ") ? header.slice(7).trim() : null;
  if (!token) throw ApiError.unauthorized();

  const claims = await verifySessionToken(token);
  if (!claims) throw ApiError.unauthorized("Your session has expired");

  const admin = await prisma.adminUser.findUnique({ where: { id: claims.sub }, include: { role: true } });
  if (!admin || admin.status !== "ACTIVE") throw ApiError.unauthorized("Your account is not active");

  return {
    id: admin.id,
    name: admin.name,
    email: admin.email,
    roleName: admin.role.name,
    permissions: admin.role.permissions,
    lastLoginAt: admin.lastLoginAt,
    createdAt: admin.createdAt,
  };
}
