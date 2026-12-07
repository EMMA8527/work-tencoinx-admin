import type { NextRequest } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";

export type AuditResult = "success" | "failure" | "denied";

export interface AuditEntry {
  admin: { id: string; name: string; email: string } | null;
  action: string;
  resource: string;
  resourceId?: string | null;
  description?: string | null;
  result: AuditResult;
  metadata?: Prisma.InputJsonValue;
}

/** Writes an admin audit log entry. Never throws — auditing must not break the request. */
export async function recordAdminAudit(req: NextRequest, entry: AuditEntry) {
  try {
    await prisma.adminAuditLog.create({
      data: {
        adminId: entry.admin?.id ?? null,
        adminName: entry.admin?.name ?? null,
        adminEmail: entry.admin?.email ?? null,
        action: entry.action,
        resource: entry.resource,
        resourceId: entry.resourceId ?? null,
        description: entry.description ?? null,
        result: entry.result,
        metadata: entry.metadata,
        ipAddress: req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || null,
        userAgent: req.headers.get("user-agent"),
      },
    });
  } catch (error) {
    console.error(`[audit] Failed to record ${entry.action}`, error);
  }
}
