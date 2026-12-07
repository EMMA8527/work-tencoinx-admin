"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { saveSettings } from "./save-settings";

export type LimitRow = {
  label: string;
  unit: "LOCAL" | "USD";
  min?: { key: string; value: number };
  max: { key: string; value: number };
};

export function LimitsForm({ limits, canManage }: { limits: LimitRow[]; canManage: boolean }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const values: Record<string, number> = {};
    for (const row of limits) {
      for (const field of [row.min, row.max]) {
        if (!field) continue;
        const value = Number(form.get(field.key));
        if (value !== field.value) values[field.key] = value;
      }
    }
    if (Object.keys(values).length === 0) return;

    setSaving(true);
    const ok = await saveSettings({ limits: values }, "Transaction limits saved");
    setSaving(false);
    if (ok) router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <div className="-mx-1 overflow-x-auto rounded-xl border border-border sm:mx-0">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead className="bg-muted/60 text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="px-3 py-3 font-medium sm:px-4">Transaction</th>
              <th className="px-3 py-3 font-medium sm:px-4">Unit</th>
              <th className="px-3 py-3 font-medium sm:px-4">Minimum</th>
              <th className="px-3 py-3 font-medium sm:px-4">Maximum</th>
            </tr>
          </thead>
          <tbody>
            {limits.map((row) => (
              <tr key={row.label} className="border-t border-border">
                <td className="px-3 py-2 font-medium sm:px-4">{row.label}</td>
                <td className="px-3 py-2 text-xs text-muted-foreground sm:px-4">
                  {row.unit === "USD" ? "USD" : "Customer currency"}
                </td>
                <td className="px-3 py-2 sm:px-4">
                  {row.min ? (
                    <Input
                      name={row.min.key}
                      type="number"
                      min={0}
                      step="any"
                      required
                      defaultValue={row.min.value}
                      disabled={!canManage}
                      aria-label={`${row.label} minimum`}
                    />
                  ) : (
                    <span className="text-xs text-muted-foreground">No minimum</span>
                  )}
                </td>
                <td className="px-3 py-2 sm:px-4">
                  <Input
                    name={row.max.key}
                    type="number"
                    min={0}
                    step="any"
                    required
                    defaultValue={row.max.value}
                    disabled={!canManage}
                    aria-label={`${row.label} maximum`}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {canManage ? (
        <Button type="submit" disabled={saving}>
          {saving ? "Saving..." : "Save limits"}
        </Button>
      ) : null}
    </form>
  );
}
