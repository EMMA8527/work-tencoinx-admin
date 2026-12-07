"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { updateKycTierAction } from "@/lib/actions/admin";
import { kycTierSchema, type KycTierInput } from "@/lib/validation/currency";

const splitList = (value: string) =>
  value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

export function KycTierForm({
  tierId,
  level,
  currencyCode,
  customerCount,
  initial,
  canManage,
}: {
  tierId: string;
  level: number;
  currencyCode: string;
  customerCount: number;
  initial: KycTierInput;
  canManage: boolean;
}) {
  const router = useRouter();
  const [title, setTitle] = useState(initial.title);
  const [daily, setDaily] = useState(String(initial.dailyLimitLocal));
  const [monthly, setMonthly] = useState(String(initial.monthlyLimitLocal));
  const [requirements, setRequirements] = useState(initial.requirements.join(", "));
  const [documentTypes, setDocumentTypes] = useState(initial.documentTypes.join(", "));
  const [saving, setSaving] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const parsed = kycTierSchema.safeParse({
      title,
      dailyLimitLocal: Number(daily),
      monthlyLimitLocal: Number(monthly),
      requirements: splitList(requirements),
      documentTypes: splitList(documentTypes),
    });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message || "Check the form");
      return;
    }

    setSaving(true);
    const result = await updateKycTierAction(tierId, parsed.data);
    setSaving(false);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    toast.success(`Tier ${level} saved`);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3 rounded-xl border border-border bg-muted/40 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Badge variant="info">Tier {level}</Badge>
          <span className="text-xs text-muted-foreground">
            {customerCount} customer{customerCount === 1 ? "" : "s"} assigned
          </span>
        </div>
        {canManage ? (
          <Button type="submit" size="sm" disabled={saving}>
            {saving ? "Saving..." : "Save tier"}
          </Button>
        ) : null}
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="space-y-2">
          <Label htmlFor={`title-${tierId}`}>Title</Label>
          <Input id={`title-${tierId}`} value={title} onChange={(e) => setTitle(e.target.value)} disabled={!canManage} />
        </div>
        <div className="space-y-2">
          <Label htmlFor={`daily-${tierId}`}>Daily limit ({currencyCode})</Label>
          <Input
            id={`daily-${tierId}`}
            type="number"
            min={0}
            step="any"
            value={daily}
            onChange={(e) => setDaily(e.target.value)}
            disabled={!canManage}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor={`monthly-${tierId}`}>Monthly limit ({currencyCode})</Label>
          <Input
            id={`monthly-${tierId}`}
            type="number"
            min={0}
            step="any"
            value={monthly}
            onChange={(e) => setMonthly(e.target.value)}
            disabled={!canManage}
          />
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor={`req-${tierId}`}>Requirements</Label>
          <Input
            id={`req-${tierId}`}
            value={requirements}
            onChange={(e) => setRequirements(e.target.value)}
            placeholder="Phone verification, Selfie verification"
            disabled={!canManage}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor={`docs-${tierId}`}>Accepted documents</Label>
          <Input
            id={`docs-${tierId}`}
            value={documentTypes}
            onChange={(e) => setDocumentTypes(e.target.value)}
            placeholder="NIN, BVN, International Passport"
            disabled={!canManage}
          />
        </div>
      </div>
      <p className="text-xs text-muted-foreground">Separate items with commas. A limit of 0 means unlimited.</p>
    </form>
  );
}
