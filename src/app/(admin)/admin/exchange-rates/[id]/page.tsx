import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { DataTable } from "@/components/shared/data-table";
import { DetailGrid } from "@/components/shared/detail-grid";
import { CurrencyForm } from "@/components/currencies/currency-form";
import { KycTierForm } from "@/components/currencies/kyc-tier-form";
import { SyncRateButton } from "@/components/currencies/sync-rate-button";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requirePermission } from "@/lib/auth/session";
import { API_PERMISSION, hasPermission } from "@/lib/permissions";
import { loadPageData } from "@/lib/api/page";
import type { ApiData } from "@/lib/api/types";
import type { getCurrency } from "@/lib/services/currencies";
import { formatAmount, formatDateTime } from "@/lib/format";
import { isCurrencyConfigId, PAYMENT_METHODS } from "@/lib/validation/currency";

type PaymentMethod = (typeof PAYMENT_METHODS)[number]["value"];

export default async function CurrencyDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const admin = await requirePermission(API_PERMISSION.SETTINGS_VIEW);
  const canManage = hasPermission(admin.permissions, API_PERMISSION.SETTINGS_MANAGE);
  const { id } = await params;
  if (!isCurrencyConfigId(id)) notFound();

  const config = await loadPageData<ApiData<typeof getCurrency>>(`/currencies/${id}`);
  const { rate } = config;
  const paymentMethods = config.paymentMethods.filter((m): m is PaymentMethod =>
    PAYMENT_METHODS.some((p) => p.value === m),
  );

  return (
    <div className="space-y-5">
      <PageHeader
        title={`${config.flag ?? ""} ${config.country} · ${config.currencyCode}`.trim()}
        description={`${config.customerCount} customers. Last changed ${formatDateTime(config.updatedAt ?? config.createdAt)}${config.modifiedBy ? ` by ${config.modifiedBy}` : ""}.`}
        actions={
          <Button asChild variant="secondary" size="sm">
            <Link href="/admin/exchange-rates">
              <ArrowLeft className="h-4 w-4" /> Exchange rates
            </Link>
          </Button>
        }
      />

      <DetailGrid
        title={`Exchange rate · USD → ${config.currencyCode}`}
        items={[
          { label: "Buy (used on the Buy screen)", value: rate ? formatAmount(rate.buy, config.currencyCode) : "Not synced" },
          { label: "Sell (app-wide rate)", value: rate ? formatAmount(rate.sell, config.currencyCode) : "Not synced" },
          { label: "Last synced", value: formatDateTime(rate?.syncedAt) },
          { label: "Provider updated", value: formatDateTime(rate?.providerUpdatedAt) },
          { label: "Source", value: rate ? `${rate.source}${rate.rateId ? ` · ${rate.rateId}` : ""}` : "—" },
          {
            label: "Sync",
            value: canManage ? (
              <SyncRateButton configId={config.id} currency={config.currencyCode} />
            ) : (
              "Needs settings:manage"
            ),
          },
        ]}
      />

      <CurrencyForm
        configId={config.id}
        currencyCode={config.currencyCode}
        canManage={canManage}
        initial={{
          country: config.country,
          flag: config.flag ?? "",
          currencyName: config.currencyName,
          symbol: config.symbol,
          phonePrefix: config.phonePrefix ?? "",
          lang: config.lang,
          isActive: config.isActive,
          depositEnabled: config.depositEnabled,
          withdrawEnabled: config.withdrawEnabled,
          note: config.note ?? "",
          paymentMethods,
          minDeposit: config.minDeposit,
          maxDeposit: config.maxDeposit,
          minWithdraw: config.minWithdraw,
          maxWithdraw: config.maxWithdraw,
        }}
      />

      <Card>
        <CardHeader>
          <CardTitle>KYC tiers</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {config.kycTiers.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No KYC tiers for this country. Customers can&apos;t complete phone verification until tier 1 exists. Use
              Import defaults on the Exchange Rates page if this country has default tiers.
            </p>
          ) : (
            config.kycTiers.map((tier) => (
              <KycTierForm
                key={tier.id}
                tierId={tier.id}
                level={tier.level}
                currencyCode={config.currencyCode}
                customerCount={tier.customerCount}
                canManage={canManage}
                initial={{
                  title: tier.title,
                  dailyLimitLocal: tier.dailyLimitLocal ?? 0,
                  monthlyLimitLocal: tier.monthlyLimitLocal ?? 0,
                  requirements: tier.requirements,
                  documentTypes: tier.documentTypes,
                }}
              />
            ))
          )}
        </CardContent>
      </Card>

      <section className="space-y-3">
        <h2 className="text-base font-semibold">KYC document types</h2>
        <DataTable
          emptyTitle="No document types for this country"
          columns={[
            { key: "type", label: "Document" },
            { key: "needs", label: "Customer provides" },
            { key: "time", label: "Estimated time" },
          ]}
          rows={config.kycDocumentTypes.map((doc) => [
            <div key="d">
              <p className="font-medium">{doc.label}</p>
              <p className="text-xs text-muted-foreground">
                {doc.type} · {doc.description}
              </p>
            </div>,
            [
              doc.requiresIdNumber ? "ID number" : null,
              doc.requiresDocumentUpload ? "Document photo" : null,
              doc.requiresBackImage ? "Back image" : null,
            ]
              .filter(Boolean)
              .join(", ") || "—",
            doc.estimatedMinutes,
          ])}
        />
      </section>
    </div>
  );
}
