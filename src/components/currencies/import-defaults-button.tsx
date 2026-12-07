"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Download } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { importDefaultCurrenciesAction } from "@/lib/actions/admin";

export function ImportDefaultsButton({ missingDefaults }: { missingDefaults: number }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [importing, setImporting] = useState(false);

  async function runImport() {
    setImporting(true);
    const result = await importDefaultCurrenciesAction();
    setImporting(false);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    const { countries, kycTiers, documentTypes } = result.data;
    toast.success(
      countries + kycTiers + documentTypes === 0
        ? "Everything is already imported"
        : `Added ${countries} countries, ${kycTiers} KYC tiers and ${documentTypes} document types`,
    );
    setOpen(false);
    router.refresh();
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant={missingDefaults > 0 ? "default" : "secondary"}>
          <Download className="h-4 w-4" /> Import defaults
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Import default countries?</DialogTitle>
          <DialogDescription>
            Adds the default supported countries, their KYC tiers and KYC document types. Only missing records are
            added: anything that already exists, including your edits, is left as it is. Exchange rates are not
            synced.
            {missingDefaults > 0 ? ` ${missingDefaults} default countries are not imported yet.` : ""}
          </DialogDescription>
        </DialogHeader>
        <Button onClick={runImport} disabled={importing}>
          {importing ? "Importing..." : "Import"}
        </Button>
      </DialogContent>
    </Dialog>
  );
}
