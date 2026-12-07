"use client";

import { useState } from "react";
import { Sidebar } from "./sidebar";
import { Header } from "./header";
import { API_PERMISSION, hasPermission } from "@/lib/permissions";

export function AdminShell({
  name,
  roleName,
  permissions,
  children,
}: {
  name: string;
  roleName: string;
  permissions: string[];
  children: React.ReactNode;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-0 flex-1 overflow-hidden">
      <Sidebar permissions={permissions} mobileOpen={mobileOpen} onMobileOpenChange={setMobileOpen} />
      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <Header
          name={name}
          roleName={roleName}
          canSearch={hasPermission(permissions, API_PERMISSION.CUSTOMERS_VIEW)}
          onMenuClick={() => setMobileOpen(true)}
        />
        <main className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-y-contain px-3.5 py-3.5 min-[430px]:px-4 sm:py-5 lg:px-[27px]">
          {children}
        </main>
      </div>
    </div>
  );
}
