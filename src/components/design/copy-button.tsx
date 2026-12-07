"use client";

import { Copy } from "lucide-react";
import { toast } from "sonner";

export function CopyButton({ value, label, className }: { value: string; label: string; className?: string }) {
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      toast.success(`${label} copied`);
    } catch {
      toast.error(`Could not copy ${label}`);
    }
  }

  return (
    <button type="button" className={className} onClick={() => void copy()} aria-label={`Copy ${label}`}>
      <Copy className="h-3.5 w-3.5" />
    </button>
  );
}
