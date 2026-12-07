"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { deleteTradeableAssetAction, updateTradeableAssetAction } from "@/lib/actions/admin";

/** Inline buy / sell switch for the assets table. */
export function AssetToggle({
  id,
  field,
  checked,
  label,
  disabled,
}: {
  id: string;
  field: "buyEnabled" | "sellEnabled";
  checked: boolean;
  label: string;
  disabled: boolean;
}) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);

  async function toggle(value: boolean) {
    setSaving(true);
    const result = await updateTradeableAssetAction(id, { [field]: value });
    setSaving(false);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    toast.success(`${label} ${value ? "enabled" : "disabled"}`);
    router.refresh();
  }

  return <Switch checked={checked} onCheckedChange={toggle} disabled={disabled || saving} aria-label={label} />;
}

export function AssetRowActions({ id, symbol, canManage }: { id: string; symbol: string; canManage: boolean }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function remove() {
    setDeleting(true);
    const result = await deleteTradeableAssetAction(id);
    setDeleting(false);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    toast.success(`${symbol} removed`);
    setOpen(false);
    router.refresh();
  }

  return (
    <div className="flex items-center justify-end gap-1">
      <Button asChild size="sm" variant="ghost">
        <Link href={`/admin/tradeable-assets/${id}`}>{canManage ? "Edit" : "View"}</Link>
      </Button>
      {canManage ? (
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm" variant="ghost" className="text-[hsl(var(--danger-fg))]">
              Delete
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Delete {symbol}?</DialogTitle>
              <DialogDescription>
                Customers will no longer be able to buy or sell {symbol}. Existing balances and transaction history are
                not affected. To pause trading temporarily, turn off buy / sell instead.
              </DialogDescription>
            </DialogHeader>
            <Button variant="destructive" onClick={remove} disabled={deleting}>
              {deleting ? "Deleting..." : `Delete ${symbol}`}
            </Button>
          </DialogContent>
        </Dialog>
      ) : null}
    </div>
  );
}
