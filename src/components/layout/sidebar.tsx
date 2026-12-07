"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { NAV_SECTIONS } from "./nav-config";
import { hasPermission } from "@/lib/permissions";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { BrandMark } from "@/components/brand/logo";

export function Sidebar({
  permissions,
  mobileOpen,
  onMobileOpenChange,
}: {
  permissions: string[];
  mobileOpen?: boolean;
  onMobileOpenChange?: (open: boolean) => void;
}) {
  const pathname = usePathname();
  const [internalOpen, setInternalOpen] = useState(false);
  const open = mobileOpen ?? internalOpen;
  const setOpen = onMobileOpenChange ?? setInternalOpen;

  useEffect(() => {
    setOpen(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open, setOpen]);

  const content = (
    <div className="flex h-full min-h-0 flex-col bg-card lg:bg-transparent">
      <div className="flex shrink-0 items-center justify-between gap-3 px-4 py-4">
        <BrandMark size="md" priority />
        <div className="flex items-center gap-1 lg:hidden">
          <ThemeToggle />
          <Button variant="ghost" size="icon" className="h-10 w-10" onClick={() => setOpen(false)} aria-label="Close navigation">
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <nav className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain px-3 pb-6">
        {NAV_SECTIONS.map((section) => {
          const items = section.items.filter((item) => !item.permission || hasPermission(permissions, item.permission));
          if (items.length === 0) return null;
          return (
            <div key={section.title}>
              <p className="mb-2 px-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground/80">
                {section.title}
              </p>
              <ul className="space-y-0.5">
                {items.map((item) => {
                  const active =
                    pathname === item.href ||
                    (item.href !== "/admin" && pathname.startsWith(`${item.href}/`));
                  const Icon = item.icon;
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={() => setOpen(false)}
                        className={cn(
                          "flex min-h-[44px] items-center gap-3 rounded-lg px-3 py-2 text-[13px] transition sm:text-sm",
                          active
                            ? "nav-active font-medium"
                            : "text-muted-foreground hover:bg-muted hover:text-foreground",
                        )}
                      >
                        <Icon className="h-[18px] w-[18px] shrink-0" />
                        <span className="flex-1 truncate">{item.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </nav>

      <div className="shrink-0 border-t border-border px-5 py-4">
        <p className="text-[10px] leading-relaxed text-muted-foreground">
          TENCOINX powered by
          <br />
          EMMPAY TECHNOLOGY LIMITED
        </p>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden h-full w-[265px] shrink-0 overflow-hidden border-r border-border bg-card lg:block">
        {content}
      </aside>

      {open ? (
        <div className="fixed inset-0 z-50 lg:hidden" style={{ height: "100dvh" }}>
          <button
            className="absolute inset-0 bg-black/55 backdrop-blur-[2px]"
            onClick={() => setOpen(false)}
            aria-label="Close overlay"
          />
          <div
            className="absolute inset-y-0 left-0 flex animate-slide-in flex-col border-r border-border bg-background shadow-panel"
            style={{ width: "min(300px, 85vw)", height: "100dvh" }}
          >
            {content}
          </div>
        </div>
      ) : null}

      {/* Mobile menu trigger lives in header; keep a fallback for layout without shell */}
      {!onMobileOpenChange ? (
        <Button
          variant="secondary"
          size="icon"
          className="fixed left-3 top-3 z-40 lg:hidden"
          onClick={() => setOpen(true)}
          aria-label="Open navigation"
        >
          <Menu className="h-4 w-4" />
        </Button>
      ) : null}
    </>
  );
}
