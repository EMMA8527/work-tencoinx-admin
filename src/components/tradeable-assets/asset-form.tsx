"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createTradeableAssetAction, updateTradeableAssetAction } from "@/lib/actions/admin";
import {
  EMPTY_CHAIN,
  tradeableAssetSchema,
  type TradeableAssetInput,
  type TradeableBlockchainInput,
} from "@/lib/validation/tradeable-asset";


export function TradeableAssetForm({
  assetId,
  initial,
  canManage,
}: {
  assetId?: string;
  initial: TradeableAssetInput;
  canManage: boolean;
}) {
  const router = useRouter();
  const [asset, setAsset] = useState<TradeableAssetInput>(initial);
  const [saving, setSaving] = useState(false);

  const set = <K extends keyof TradeableAssetInput>(key: K, value: TradeableAssetInput[K]) =>
    setAsset((prev) => ({ ...prev, [key]: value }));

  const setChain = (index: number, patch: Partial<TradeableBlockchainInput>) =>
    set(
      "blockchains",
      asset.blockchains.map((chain, i) => (i === index ? { ...chain, ...patch } : chain)),
    );

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const parsed = tradeableAssetSchema.safeParse(asset);
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message || "Check the form");
      return;
    }

    setSaving(true);
    const result = assetId
      ? await updateTradeableAssetAction(assetId, parsed.data)
      : await createTradeableAssetAction(parsed.data);
    setSaving(false);

    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    toast.success(assetId ? `${parsed.data.symbol} updated` : `${parsed.data.symbol} added`);
    router.push("/admin/tradeable-assets");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Token</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="symbol">Symbol</Label>
            <Input
              id="symbol"
              value={asset.symbol}
              onChange={(e) => set("symbol", e.target.value.toUpperCase())}
              placeholder="USDT"
              disabled={!canManage}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              value={asset.name}
              onChange={(e) => set("name", e.target.value)}
              placeholder="Tether"
              disabled={!canManage}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="decimals">Decimals</Label>
            <Input
              id="decimals"
              type="number"
              min={0}
              max={36}
              value={asset.decimals}
              onChange={(e) => set("decimals", Number(e.target.value))}
              disabled={!canManage}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="sortOrder">Display order</Label>
            <Input
              id="sortOrder"
              type="number"
              value={asset.sortOrder}
              onChange={(e) => set("sortOrder", Number(e.target.value))}
              disabled={!canManage}
              required
            />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="logoUrl">Logo URL (optional)</Label>
            <Input
              id="logoUrl"
              value={asset.logoUrl}
              onChange={(e) => set("logoUrl", e.target.value)}
              placeholder="https://…/usdt.png — the app falls back to its default icon"
              disabled={!canManage}
            />
          </div>
          <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-muted/40 px-4 py-3">
            <div>
              <p className="text-sm font-medium">Available to buy</p>
              <p className="text-xs text-muted-foreground">Shown on the mobile Buy screen.</p>
            </div>
            <Switch
              checked={asset.buyEnabled}
              onCheckedChange={(v) => set("buyEnabled", v)}
              disabled={!canManage}
              aria-label="Available to buy"
            />
          </div>
          <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-muted/40 px-4 py-3">
            <div>
              <p className="text-sm font-medium">Available to sell</p>
              <p className="text-xs text-muted-foreground">Customers can sell holdings of this token.</p>
            </div>
            <Switch
              checked={asset.sellEnabled}
              onCheckedChange={(v) => set("sellEnabled", v)}
              disabled={!canManage}
              aria-label="Available to sell"
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <CardTitle>Blockchains</CardTitle>
          {canManage ? (
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={() => set("blockchains", [...asset.blockchains, { ...EMPTY_CHAIN }])}
            >
              <Plus className="h-4 w-4" /> Add blockchain
            </Button>
          ) : null}
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-xs text-muted-foreground">
            The chain slug must match the wallet / provider chain (e.g. tron, ethereum, bsc, bitcoin). Inactive
            blockchains are hidden from customers.
          </p>
          {asset.blockchains.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No blockchains yet. The asset will not appear in the app until it has at least one active blockchain.
            </p>
          ) : null}
          {asset.blockchains.map((chain, index) => (
            <div
              key={index}
              className="grid items-end gap-3 rounded-xl border border-border bg-muted/40 p-3 sm:grid-cols-[1fr_1fr_auto_auto]"
            >
              <div className="space-y-2">
                <Label htmlFor={`chain-${index}`}>Chain slug</Label>
                <Input
                  id={`chain-${index}`}
                  value={chain.blockchain}
                  onChange={(e) => setChain(index, { blockchain: e.target.value.toLowerCase() })}
                  placeholder="tron"
                  disabled={!canManage}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor={`display-${index}`}>Display name</Label>
                <Input
                  id={`display-${index}`}
                  value={chain.displayName}
                  onChange={(e) => setChain(index, { displayName: e.target.value })}
                  placeholder="TRC20"
                  disabled={!canManage}
                  required
                />
              </div>
              <div className="flex h-10 items-center gap-2">
                <Switch
                  checked={chain.isActive}
                  onCheckedChange={(v) => setChain(index, { isActive: v })}
                  disabled={!canManage}
                  aria-label="Active"
                />
                <span className="text-xs text-muted-foreground">Active</span>
              </div>
              {canManage ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Remove blockchain"
                  onClick={() => set("blockchains", asset.blockchains.filter((_, i) => i !== index))}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              ) : null}
            </div>
          ))}
        </CardContent>
      </Card>

      {canManage ? (
        <div className="flex gap-2">
          <Button type="submit" disabled={saving}>
            {saving ? "Saving..." : assetId ? "Save changes" : "Add asset"}
          </Button>
          <Button type="button" variant="secondary" onClick={() => router.push("/admin/tradeable-assets")}>
            Cancel
          </Button>
        </div>
      ) : null}
    </form>
  );
}
