/**
 * Creates the default admin roles (Super Admin, Admin, Operator) and the first super admin.
 * Usage: SEED_ADMIN_EMAIL=you@tencoinx.com SEED_ADMIN_NAME="Your Name" npm run db:seed
 */
import { PrismaClient } from "@prisma/client";
import { ADMIN_ROLES } from "../src/lib/permissions";

async function main() {
  const prisma = new PrismaClient();

  try {
    for (const role of Object.values(ADMIN_ROLES)) {
      await prisma.adminRole.upsert({
        where: { name: role.name },
        update: {},
        create: { name: role.name, description: role.description, permissions: [...role.permissions] },
      });
      console.log(`Role ready: ${role.name}`);
    }

    const email = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
    if (!email) {
      console.log("SEED_ADMIN_EMAIL not set; skipping the first super admin.");
      return;
    }

    const superAdmin = await prisma.adminRole.findUniqueOrThrow({ where: { name: ADMIN_ROLES.superAdmin.name } });
    await prisma.adminUser.upsert({
      where: { email },
      update: {},
      create: {
        email,
        name: process.env.SEED_ADMIN_NAME?.trim() || ADMIN_ROLES.superAdmin.name,
        status: "ACTIVE",
        roleId: superAdmin.id,
      },
    });
    console.log(`Super admin ready: ${email}. Sign in at /login with this email.`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
