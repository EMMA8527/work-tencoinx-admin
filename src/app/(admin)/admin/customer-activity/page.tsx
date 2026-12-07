import Link from "next/link";
import { PageHeader } from "@/components/shared/page-header";
import { LinkTabs } from "@/components/shared/link-tabs";
import { Pagination } from "@/components/shared/pagination";
import { ActivityTable } from "@/components/activity/activity-table";
import { Button } from "@/components/ui/button";
import { requirePermission } from "@/lib/auth/session";
import { API_PERMISSION } from "@/lib/permissions";
import { loadPageData } from "@/lib/api/page";
import type { ApiData } from "@/lib/api/types";
import type { listActivity } from "@/lib/services/activity";
import { ACTIVITY_TABS, type ActivityTab } from "@/lib/domain";

type SearchParams = { tab?: string; asset?: string; userId?: string; page?: string; pageSize?: string };

export default async function CustomerActivityPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  await requirePermission(API_PERMISSION.CUSTOMERS_VIEW);
  const sp = await searchParams;

  const tab = (ACTIVITY_TABS.find((t) => t.value === sp.tab) ?? ACTIVITY_TABS[0]).value as ActivityTab;
  const tabConfig = ACTIVITY_TABS.find((t) => t.value === tab)!;
  const asset = sp.asset === "crypto" ? "crypto" : "fiat";

  const data = await loadPageData<ApiData<typeof listActivity>>("/activity", {
    tab,
    asset: tabConfig.hasAsset ? asset : undefined,
    userId: sp.userId,
    page: sp.page,
    pageSize: sp.pageSize,
  });

  const base = (params: Record<string, string | undefined>) => {
    const q = new URLSearchParams();
    Object.entries({ userId: sp.userId, ...params }).forEach(([k, v]) => v && q.set(k, v));
    return `/admin/customer-activity?${q.toString()}`;
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Customer Activity"
        description="Sign-ups, sign-ins, money movement, verification and security events across the platform."
        actions={
          sp.userId ? (
            <Button asChild variant="secondary" size="sm">
              <Link href={`/admin/customer-activity?tab=${tab}`}>Show all customers</Link>
            </Button>
          ) : null
        }
      />
      <div className="overflow-x-auto">
        <LinkTabs
          active={tab}
          tabs={ACTIVITY_TABS.map((t) => ({ value: t.value, label: t.label, href: base({ tab: t.value }) }))}
        />
      </div>
      {tabConfig.hasAsset ? (
        <div>
          <LinkTabs
            active={asset}
            tabs={[
              { value: "fiat", label: "Fiat", href: base({ tab, asset: "fiat" }) },
              { value: "crypto", label: "Crypto", href: base({ tab, asset: "crypto" }) },
            ]}
          />
        </div>
      ) : null}

      <ActivityTable rows={data.items} />
      <Pagination
        page={data.page}
        pageSize={data.pageSize}
        total={data.total}
        basePath="/admin/customer-activity"
        query={{ tab, asset: tabConfig.hasAsset ? asset : undefined, userId: sp.userId }}
        noun="events"
      />
      {["kyc", "phone"].includes(tab) ? (
        <p className="mt-2 text-xs text-muted-foreground">
          KYC and phone verification events are recorded from this release onwards.
        </p>
      ) : null}
    </div>
  );
}
