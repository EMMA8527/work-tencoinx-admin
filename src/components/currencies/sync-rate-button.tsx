"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { syncCurrencyRateAction } from "@/lib/actions/admin";
import { formatAmount } from "@/lib/format";

/** Pulls the Yellow Card rate for a single country's currency. */
export function SyncRateButton({
  configId,
  currency,
  disabled,
  size = "sm",
}: {
  configId: string;
  currency: string;
  disabled?: boolean;
  size?: "sm" | "default";
}) {
  const router = useRouter();
  const [syncing, setSyncing] = useState(false);

  async function sync() {
    setSyncing(true);
    const result = await syncCurrencyRateAction(configId);
    setSyncing(false);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    toast.success(`USD → ${currency} synced: sell ${formatAmount(result.data.sell, currency)}`);
    router.refresh();
  }

  return (
    <Button size={size} variant="secondary" onClick={sync} disabled={disabled || syncing}>
      <RefreshCw className={syncing ? "h-4 w-4 animate-spin" : "h-4 w-4"} />
      {syncing ? "Syncing..." : "Sync rate"}
    </Button>
  );
}
