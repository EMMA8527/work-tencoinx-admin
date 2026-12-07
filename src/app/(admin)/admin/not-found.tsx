import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function AdminNotFound() {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-center">
      <p className="text-sm uppercase tracking-[0.2em] text-gold">404</p>
      <h1 className="text-2xl font-semibold">Record not found</h1>
      <p className="max-w-md text-sm text-muted-foreground">
        The admin page or resource you requested does not exist, or you do not have permission to view it.
      </p>
      <Button asChild>
        <Link href="/admin">Return to dashboard</Link>
      </Button>
    </div>
  );
}
