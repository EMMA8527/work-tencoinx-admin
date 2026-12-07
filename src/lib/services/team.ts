import type { AdminStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { sendInviteLink } from "@/lib/auth/magic-link";
import { ApiError } from "@/lib/api/errors";
import { pageWindow } from "@/lib/api/pagination";
import { isObjectId } from "@/lib/ids";
import { API_PERMISSION } from "@/lib/permissions";

export const ADMIN_STATUSES: AdminStatus[] = ["INVITED", "ACTIVE", "DISABLED"];

export async function listAdmins(f: { q?: string; roleId?: string; status?: string; invitedById?: string; page: number; pageSize: number }) {
  const q = f.q?.trim();
  const where: Prisma.AdminUserWhereInput = {
    ...(f.roleId && isObjectId(f.roleId) ? { roleId: f.roleId } : {}),
    ...(f.status && ADMIN_STATUSES.includes(f.status as AdminStatus) ? { status: f.status as AdminStatus } : {}),
    ...(f.invitedById && isObjectId(f.invitedById) ? { invitedById: f.invitedById } : {}),
    ...(q
      ? {
        OR: [
          { name: { contains: q, mode: "insensitive" } },
          { email: { contains: q, mode: "insensitive" } },
          { role: { is: { name: { contains: q, mode: "insensitive" } } } },
        ],
      }
      : {}),
  };

  const [items, total, active, invited, disabled] = await Promise.all([
    prisma.adminUser.findMany({
      where,
      orderBy: { createdAt: "desc" },
      ...pageWindow(f.page, f.pageSize),
      include: { role: { select: { id: true, name: true, permissions: true } } },
    }),
    prisma.adminUser.count({ where }),
    prisma.adminUser.count({ where: { status: "ACTIVE" } }),
    prisma.adminUser.count({ where: { status: "INVITED" } }),
    prisma.adminUser.count({ where: { status: "DISABLED" } }),
  ]);

  return {
    items,
    total,
    page: f.page,
    pageSize: f.pageSize,
    stats: { total: active + invited + disabled, active, invited, disabled },
  };
}

export function listRoles() {
  return prisma.adminRole.findMany({
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      description: true,
      permissions: true,
      createdAt: true,
      _count: { select: { admins: true } },
    },
  });
}

export async function getAdmin(id: string) {
  const admin = await prisma.adminUser.findUnique({ where: { id }, include: { role: true } });
  if (!admin) throw ApiError.notFound("Administrator not found");

  const [invitedBy, invitedCount] = await Promise.all([
    admin.invitedById
      ? prisma.adminUser.findUnique({ where: { id: admin.invitedById }, select: { id: true, name: true, email: true } })
      : null,
    prisma.adminUser.count({ where: { invitedById: id } }),
  ]);

  return { ...admin, invitedBy, invitedCount };
}

export async function inviteAdmin(input: { name: string; email: string; roleId: string }, inviter: { id: string; name: string }) {
  const email = input.email.trim().toLowerCase();

  const [existing, role] = await Promise.all([
    prisma.adminUser.findUnique({ where: { email } }),
    prisma.adminRole.findUnique({ where: { id: input.roleId } }),
  ]);
  if (existing) throw ApiError.conflict("An administrator with this email already exists");
  if (!role) throw ApiError.notFound("Role not found");

  const admin = await prisma.adminUser.create({
    data: { email, name: input.name.trim(), roleId: role.id, status: "INVITED", invitedById: inviter.id },
  });

  let emailSent = true;
  try {
    await sendInviteLink(admin, inviter.name, role.name);
  } catch (error) {
    console.error("[team] Failed to send invite email", error);
    emailSent = false;
  }

  return {
    id: admin.id,
    message: emailSent
      ? `Invite sent to ${admin.email}`
      : `${admin.email} was added, but the invite email could not be sent. Use "Resend invite" once email is configured.`,
  };
}

export async function resendInvite(id: string, inviter: { name: string }) {
  const admin = await prisma.adminUser.findUnique({ where: { id }, include: { role: true } });
  if (!admin) throw ApiError.notFound("Administrator not found");
  if (admin.status !== "INVITED") throw ApiError.badRequest("Only pending invites can be resent");

  try {
    await sendInviteLink(admin, inviter.name, admin.role.name);
  } catch (error) {
    console.error("[team] Failed to resend invite", error);
    throw new ApiError(502, "Could not send the invite email");
  }
}

export async function setAdminEnabled(
  id: string,
  enabled: boolean,
  actor: { id: string; permissions: string[] },
  reason?: string,
) {
  if (id === actor.id) throw ApiError.badRequest("You cannot change your own access");

  const admin = await prisma.adminUser.findUnique({ where: { id }, include: { role: true } });
  if (!admin) throw ApiError.notFound("Administrator not found");

  const targetIsSuperAdmin = admin.role.permissions.includes(API_PERMISSION.ALL);
  if (targetIsSuperAdmin && !actor.permissions.includes(API_PERMISSION.ALL)) {
    throw ApiError.forbidden("Only a super admin can change another super admin's access");
  }

  const updated = enabled
    ? await prisma.adminUser.update({
      where: { id },
      // Admins who never accepted their invite go back to INVITED.
      data: { status: admin.lastLoginAt ? "ACTIVE" : "INVITED", disabledAt: null, disabledReason: null },
    })
    : await prisma.adminUser.update({
      where: { id },
      data: { status: "DISABLED", disabledAt: new Date(), disabledReason: reason?.trim() || null },
    });

  return { status: updated.status, name: admin.name, email: admin.email };
}
