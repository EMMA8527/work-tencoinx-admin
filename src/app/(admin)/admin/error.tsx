"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 px-4 text-center">
      <div className="rounded-xl border border-border bg-card px-6 py-8 shadow-panel">
        <h2 className="text-lg font-semibold">Something went wrong</h2>
        <p className="mt-2 max-w-md text-sm text-muted-foreground">
          This section failed to load. Retry the action, or return to the dashboard if the problem continues.
        </p>
        {error.digest ? (
          <p className="mt-2 text-[11px] text-muted-foreground">Ref {error.digest}</p>
        ) : null}
        <div className="mt-5 flex justify-center gap-2">
          <Button onClick={reset}>Try again</Button>
          <Button variant="secondary" onClick={() => (window.location.href = "/admin")}>
            Dashboard
          </Button>
        </div>
      </div>
    </div>
  );
}
