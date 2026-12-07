"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { LogOut, Menu, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { initials } from "@/lib/utils";
import { logoutAction } from "@/lib/actions/auth";
import { searchAction } from "@/lib/actions/admin";
import { formatUserName } from "@/lib/user-name";

type SearchResult = Extract<Awaited<ReturnType<typeof searchAction>>, { ok: true }>["data"];

export function Header({
  name,
  roleName,
  canSearch,
  onMenuClick,
}: {
  name: string;
  roleName: string;
  canSearch: boolean;
  onMenuClick?: () => void;
}) {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [results, setResults] = useState<SearchResult | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        document.getElementById("global-search")?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!q.trim()) {
      setResults(null);
      return;
    }
    const handle = setTimeout(async () => {
      const result = await searchAction(q);
      if (result.ok) setResults(result.data);
    }, 220);
    return () => clearTimeout(handle);
  }, [q]);

  const hasResults = useMemo(
    () => !!results && (results.customers.length > 0 || results.transactions.length > 0),
    [results],
  );

  async function logout() {
    setLoggingOut(true);
    await logoutAction();
  }

  return (
    <header className="sticky top-0 z-30 shrink-0 border-b border-border bg-card pt-[env(safe-area-inset-top,0px)]">
      <div className="flex items-center gap-2 px-3.5 py-2.5 sm:gap-3 lg:h-14 lg:px-[27px] lg:py-0">
        {onMenuClick ? (
          <Button
            variant="secondary"
            size="icon"
            className="shrink-0 lg:hidden"
            onClick={onMenuClick}
            aria-label="Open navigation"
          >
            <Menu className="h-4 w-4" />
          </Button>
        ) : null}

        {canSearch ? (
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="global-search"
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setOpen(true);
              }}
              onFocus={() => setOpen(true)}
              onBlur={() => setTimeout(() => setOpen(false), 150)}
              placeholder="Search customers or transaction references…"
              className="h-10 border-border bg-background pl-9 text-foreground placeholder:text-muted-foreground lg:h-9"
              aria-label="Global search"
            />
            <span className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 text-[10px] text-muted-foreground md:inline">
              ⌘K
            </span>
            {open && q && (
              <div className="absolute left-0 right-0 top-12 z-50 max-h-[70vh] overflow-y-auto rounded-xl border border-border bg-popover p-2 shadow-panel sm:max-h-96">
                {!hasResults ? (
                  <p className="px-3 py-4 text-sm text-muted-foreground">No matching records.</p>
                ) : (
                  <div className="space-y-2">
                    {results?.customers.map((c) => (
                      <Link key={c.id} href={`/admin/customers/${c.id}`} className="block rounded-lg px-3 py-2 hover:bg-muted">
                        <p className="text-sm font-medium">{formatUserName(c)}</p>
                        <p className="text-xs text-muted-foreground">Customer · {c.email}</p>
                      </Link>
                    ))}
                    {results?.transactions.map((t) => (
                      <Link
                        key={`${t.kind}-${t.id}`}
                        href={`/admin/transactions/${t.kind}/${t.id}`}
                        className="block rounded-lg px-3 py-2 hover:bg-muted"
                      >
                        <p className="text-sm font-medium">{t.reference}</p>
                        <p className="text-xs text-muted-foreground">
                          {t.kind === "fiat" ? "Fiat" : t.kind === "crypto" ? "Crypto" : "Trade"} transaction · {t.customerName}
                        </p>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="flex-1" />
        )}

        <ThemeToggle className="hidden sm:inline-flex" />

        <Link
          href="/admin/profile"
          className="hidden items-center gap-3 rounded-xl border border-border bg-card px-3 py-1.5 transition hover:border-gold/30 md:flex"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gold text-xs font-bold text-brand-ink">
            {initials(name)}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">{name}</p>
            <p className="truncate text-xs text-muted-foreground">{roleName}</p>
          </div>
        </Link>

        <Link
          href="/admin/profile"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gold text-xs font-bold text-brand-ink md:hidden"
          aria-label="Profile"
        >
          {initials(name)}
        </Link>

        <Button variant="ghost" size="icon" onClick={logout} disabled={loggingOut} aria-label="Sign out" className="shrink-0">
          <LogOut className="h-4 w-4" />
        </Button>
      </div>
    </header>
  );
}
