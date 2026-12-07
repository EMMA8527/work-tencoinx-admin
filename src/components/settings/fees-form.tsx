"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { PlatformFeeField } from "@/lib/services/platform";
import { saveSettings } from "./save-settings";

export function FeesForm({
  fees,
  canManage,
}: {
  fees: { key: PlatformFeeField; label: string; hint: string; value: number }[];
  canManage: boolean;
}) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const changed: Partial<Record<PlatformFeeField, number>> = {};
    for (const fee of fees) {
      const value = Number(form.get(fee.key));
      if (value !== fee.value) changed[fee.key] = value;
    }
    if (Object.keys(changed).length === 0) return;

    setSaving(true);
    const ok = await saveSettings({ fees: changed }, "Fees saved");
    setSaving(false);
    if (ok) router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {fees.map((fee) => (
        <div key={fee.key} className="max-w-xs space-y-2">
          <Label htmlFor={fee.key}>{fee.label}</Label>
          <Input
            id={fee.key}
            name={fee.key}
            type="number"
            min={0}
            max={100}
            step="any"
            required
            defaultValue={fee.value}
            disabled={!canManage}
          />
          <p className="text-xs text-muted-foreground">{fee.hint}</p>
        </div>
      ))}
      {canManage ? (
        <Button type="submit" disabled={saving}>
          {saving ? "Saving..." : "Save fees"}
        </Button>
      ) : null}
    </form>
  );
}
