import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth/session";
import { AdminShell } from "@/components/layout/admin-shell";
import { ForbiddenBanner } from "@/components/shared/forbidden-banner";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();

  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      <Suspense fallback={null}>
        <ForbiddenBanner />
      </Suspense>
      <AdminShell name={admin.name} roleName={admin.roleName} permissions={admin.permissions}>
        {children}
      </AdminShell>
    </div>
  );
}
