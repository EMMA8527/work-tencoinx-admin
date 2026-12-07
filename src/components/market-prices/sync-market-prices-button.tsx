"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { syncMarketPricesAction } from "@/lib/actions/admin";

export function SyncMarketPricesButton() {
  const router = useRouter();
  const [syncing, setSyncing] = useState(false);

  async function sync() {
    setSyncing(true);
    try {
      const result = await syncMarketPricesAction();
      if (!result.ok) {
        toast.error(result.error);
        return;
      }

      toast.success(`${result.data.count} USD market prices synced`);
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not sync market prices");
    } finally {
      setSyncing(false);
    }
  }

  return (
    <Button variant="secondary" onClick={sync} disabled={syncing}>
      <RefreshCw className={syncing ? "h-4 w-4 animate-spin" : "h-4 w-4"} />
      {syncing ? "Syncing..." : "Sync prices"}
    </Button>
  );
}
