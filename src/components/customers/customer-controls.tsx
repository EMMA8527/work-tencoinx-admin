"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { updateCustomerControlsAction } from "@/lib/actions/admin";
import type { ProfileFeatureKey } from "@/lib/domain";

export function CustomerControls({
  customerId,
  accountStatus,
  features,
  kycLevel,
  kycTiers,
  canManage,
}: {
  customerId: string;
  accountStatus: string;
  features: { key: ProfileFeatureKey; label: string; enabled: boolean }[];
  kycLevel: number;
  kycTiers: { level: number; title: string }[];
  canManage: boolean;
}) {
  const router = useRouter();
  const [saving, setSaving] = useState<string | null>(null);

  async function save(
    field: string,
    body: { accountStatus?: string; features?: Record<string, boolean>; kycLevel?: number },
  ) {
    setSaving(field);
    const result = await updateCustomerControlsAction(customerId, body);
    setSaving(null);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    toast.success("Customer updated");
    router.refresh();
  }

  return (
    <div className="space-y-4 p-5">
      <div className="flex flex-col gap-2 rounded-xl border border-border bg-muted/40 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-medium">Account status</p>
          <p className="text-xs text-muted-foreground">Suspended and frozen customers cannot use the app.</p>
        </div>
        <select
          value={accountStatus}
          disabled={!canManage || saving === "accountStatus"}
          onChange={(e) => save("accountStatus", { accountStatus: e.target.value })}
          className="h-10 rounded-lg border border-border bg-brand-elevated px-3 text-sm disabled:opacity-60"
        >
          <option value="ACTIVE">Active</option>
          <option value="SUSPENDED">Suspended</option>
          <option value="FROZEN">Frozen</option>
        </select>
      </div>

      <div className="flex flex-col gap-2 rounded-xl border border-border bg-muted/40 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-medium">KYC tier</p>
          <p className="text-xs text-muted-foreground">
            {kycTiers.length > 0
              ? "Sets the customer's KYC level and the limits of that tier. Verification status is not changed."
              : "The customer's country has no KYC tiers yet."}
          </p>
        </div>
        <select
          value={kycLevel}
          disabled={!canManage || kycTiers.length === 0 || saving === "kycLevel"}
          onChange={(e) => save("kycLevel", { kycLevel: Number(e.target.value) })}
          className="h-10 rounded-lg border border-border bg-brand-elevated px-3 text-sm disabled:opacity-60"
        >
          <option value={0}>Level 0 · Unverified</option>
          {kycTiers.map((tier) => (
            <option key={tier.level} value={tier.level}>
              Level {tier.level} · {tier.title}
            </option>
          ))}
          {kycLevel > 0 && !kycTiers.some((t) => t.level === kycLevel) ? (
            <option value={kycLevel}>Level {kycLevel} · no matching tier</option>
          ) : null}
        </select>
      </div>

      <div className="space-y-2">
        {features.map((feature) => (
          <div
            key={feature.key}
            className="flex items-center justify-between gap-3 rounded-xl border border-border bg-muted/40 px-4 py-3"
          >
            <p className="text-sm font-medium">{feature.label}</p>
            <Switch
              checked={feature.enabled}
              disabled={!canManage || saving === feature.key}
              onCheckedChange={(checked) => save(feature.key, { features: { [feature.key]: checked } })}
              aria-label={feature.label}
            />
          </div>
        ))}
      </div>

      {!canManage ? (
        <p className="text-xs text-muted-foreground">You need customers:manage to change these controls.</p>
      ) : null}
    </div>
  );
}
