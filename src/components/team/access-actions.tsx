"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { resendInviteAction, setAdminEnabledAction } from "@/lib/actions/admin";

export function AdminAccessActions({ id, status }: { id: string; status: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);
  const isDisabled = status === "DISABLED";

  async function submit(enabled: boolean) {
    setLoading(true);
    const result = await setAdminEnabledAction(id, enabled, reason || undefined);
    setLoading(false);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    toast.success(enabled ? "Administrator re-enabled" : "Administrator disabled");
    setOpen(false);
    setReason("");
    router.refresh();
  }

  if (isDisabled) {
    return (
      <Button size="sm" variant="success" disabled={loading} onClick={() => submit(true)}>
        {loading ? "Enabling..." : "Enable"}
      </Button>
    );
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="destructive">
          Disable
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Disable administrator</DialogTitle>
          <DialogDescription>
            Disabled administrators are signed out on their next request and cannot sign in again until re-enabled.
          </DialogDescription>
        </DialogHeader>
        <Input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Reason (optional)" />
        <Button variant="destructive" onClick={() => submit(false)} disabled={loading}>
          {loading ? "Disabling..." : "Disable administrator"}
        </Button>
      </DialogContent>
    </Dialog>
  );
}

export function ResendInviteButton({ id }: { id: string }) {
  const [loading, setLoading] = useState(false);

  async function resend() {
    setLoading(true);
    const result = await resendInviteAction(id);
    setLoading(false);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    toast.success("Invite resent");
  }

  return (
    <Button size="sm" variant="secondary" disabled={loading} onClick={resend}>
      {loading ? "Sending..." : "Resend invite"}
    </Button>
  );
}
