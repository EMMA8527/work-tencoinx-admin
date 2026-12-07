"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { updateCurrencyAction } from "@/lib/actions/admin";
import { fiatCurrencySchema, PAYMENT_METHODS, type FiatCurrencyInput } from "@/lib/validation/currency";

type TextField = "country" | "flag" | "currencyName" | "symbol" | "phonePrefix" | "lang";
type LimitField = "minDeposit" | "maxDeposit" | "minWithdraw" | "maxWithdraw";
type ToggleField = "isActive" | "depositEnabled" | "withdrawEnabled";

const TEXT_FIELDS: { key: TextField; label: string; placeholder?: string }[] = [
  { key: "country", label: "Country name" },
  { key: "flag", label: "Flag emoji", placeholder: "🇳🇬" },
  { key: "currencyName", label: "Currency name" },
  { key: "symbol", label: "Currency symbol", placeholder: "₦" },
  { key: "phonePrefix", label: "Phone prefix", placeholder: "+234" },
  { key: "lang", label: "App language", placeholder: "en" },
];

const LIMIT_FIELDS: { key: LimitField; label: string }[] = [
  { key: "minDeposit", label: "Minimum deposit" },
  { key: "maxDeposit", label: "Maximum deposit" },
  { key: "minWithdraw", label: "Minimum withdrawal" },
  { key: "maxWithdraw", label: "Maximum withdrawal" },
];

const TOGGLES: { key: ToggleField; label: string; hint: string }[] = [
  { key: "isActive", label: "Supported", hint: "Shown at signup and in the app. Turn off to stop new sign-ups from this country." },
  { key: "depositEnabled", label: "Deposits", hint: "Customers in this country can deposit fiat." },
  { key: "withdrawEnabled", label: "Withdrawals", hint: "Customers in this country can withdraw fiat." },
];

export function CurrencyForm({
  configId,
  currencyCode,
  initial,
  canManage,
}: {
  configId: string;
  currencyCode: string;
  initial: FiatCurrencyInput;
  canManage: boolean;
}) {
  const router = useRouter();
  const [values, setValues] = useState<FiatCurrencyInput>(initial);
  const [saving, setSaving] = useState(false);

  const set = <K extends keyof FiatCurrencyInput>(key: K, value: FiatCurrencyInput[K]) =>
    setValues((prev) => ({ ...prev, [key]: value }));

  const toggleMethod = (method: string, on: boolean) =>
    set(
      "paymentMethods",
      on ? [...values.paymentMethods, method] : values.paymentMethods.filter((m) => m !== method),
    );

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const parsed = fiatCurrencySchema.safeParse(values);
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message || "Check the form");
      return;
    }

    setSaving(true);
    const result = await updateCurrencyAction(configId, parsed.data);
    setSaving(false);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    toast.success(`${parsed.data.country} updated`);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Country & currency</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2">
          {TEXT_FIELDS.map((field) => (
            <div key={field.key} className="space-y-2">
              <Label htmlFor={field.key}>{field.label}</Label>
              <Input
                id={field.key}
                value={values[field.key]}
                onChange={(e) => set(field.key, e.target.value)}
                placeholder={field.placeholder}
                disabled={!canManage}
              />
            </div>
          ))}
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="note">Note (optional)</Label>
            <Input
              id="note"
              value={values.note}
              onChange={(e) => set("note", e.target.value)}
              placeholder="e.g. Coming soon"
              disabled={!canManage}
            />
          </div>
          {TOGGLES.map((toggle) => (
            <div
              key={toggle.key}
              className="flex items-center justify-between gap-3 rounded-xl border border-border bg-muted/40 px-4 py-3"
            >
              <div>
                <p className="text-sm font-medium">{toggle.label}</p>
                <p className="text-xs text-muted-foreground">{toggle.hint}</p>
              </div>
              <Switch
                checked={values[toggle.key]}
                onCheckedChange={(v) => set(toggle.key, v)}
                disabled={!canManage}
                aria-label={toggle.label}
              />
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Payment methods & limits</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {PAYMENT_METHODS.map((method) => (
              <label
                key={method.value}
                className="flex items-center gap-2 rounded-xl border border-border bg-muted/40 px-4 py-2 text-sm"
              >
                <Switch
                  checked={values.paymentMethods.includes(method.value)}
                  onCheckedChange={(on) => toggleMethod(method.value, on)}
                  disabled={!canManage}
                  aria-label={method.label}
                />
                {method.label}
              </label>
            ))}
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {LIMIT_FIELDS.map((field) => (
              <div key={field.key} className="space-y-2">
                <Label htmlFor={field.key}>
                  {field.label} ({currencyCode})
                </Label>
                <Input
                  id={field.key}
                  type="number"
                  min={0}
                  step={1}
                  value={values[field.key]}
                  onChange={(e) => set(field.key, Number(e.target.value))}
                  disabled={!canManage}
                  required
                />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {canManage ? (
        <Button type="submit" disabled={saving}>
          {saving ? "Saving..." : "Save changes"}
        </Button>
      ) : null}
    </form>
  );
}
