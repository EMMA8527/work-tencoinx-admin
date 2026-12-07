"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";

export function ForbiddenBanner() {
  const searchParams = useSearchParams();
  const router = useRouter();

  useEffect(() => {
    if (searchParams.get("forbidden") === "1") {
      toast.error("You do not have permission to open that section.");
      const url = new URL(window.location.href);
      url.searchParams.delete("forbidden");
      router.replace(url.pathname + (url.search || ""));
    }
  }, [searchParams, router]);

  return null;
}
