import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { isObjectId } from "@/lib/ids";
import { pageWindow } from "@/lib/api/pagination";

export async function listAdminAuditLogs(f: {
  adminId?: string;
  resourceId?: string;
  action?: string;
  result?: string;
  q?: string;
  page: number;
  pageSize: number;
}) {
  const q = f.q?.trim();
  const where: Prisma.AdminAuditLogWhereInput = {
    ...(f.adminId && isObjectId(f.adminId) ? { adminId: f.adminId } : {}),
    ...(f.resourceId ? { resourceId: f.resourceId } : {}),
    ...(f.action ? { action: f.action } : {}),
    ...(f.result ? { result: f.result } : {}),
    ...(q
      ? {
        OR: [
          { description: { contains: q, mode: "insensitive" } },
          { adminEmail: { contains: q, mode: "insensitive" } },
          { adminName: { contains: q, mode: "insensitive" } },
          { resourceId: q },
        ],
      }
      : {}),
  };

  const [items, total] = await Promise.all([
    prisma.adminAuditLog.findMany({
      where,
      orderBy: { createdAt: "desc" },
      ...pageWindow(f.page, f.pageSize),
    }),
    prisma.adminAuditLog.count({ where }),
  ]);

  return { items, total, page: f.page, pageSize: f.pageSize };
}
