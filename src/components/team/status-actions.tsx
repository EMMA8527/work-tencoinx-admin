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

export function TeamStatusActions({ id, name, status }: { id: string; name: string; status: string }) {
  const router = useRouter();
  const [reason, setReason] = useState("");
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const disabling = status !== "DISABLED";

  async function submit() {
    setLoading(true);
    const result = await setAdminEnabledAction(id, !disabling, reason || undefined);
    setLoading(false);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    toast.success(disabling ? `${name} has been disabled` : `${name} has been re-enabled`);
    setOpen(false);
    setReason("");
    router.refresh();
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant={disabling ? "destructive" : "success"}>
          {disabling ? "Disable" : "Enable"}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{disabling ? `Disable ${name}` : `Enable ${name}`}</DialogTitle>
          <DialogDescription>
            {disabling
              ? "Disabled administrators are signed out on their next request and cannot request sign-in links."
              : "They will be able to sign in again with a magic link."}
          </DialogDescription>
        </DialogHeader>
        {disabling ? (
          <Input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Reason (optional)" />
        ) : null}
        <Button variant={disabling ? "destructive" : "default"} onClick={submit} disabled={loading}>
          {loading ? "Saving..." : disabling ? "Disable administrator" : "Enable administrator"}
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
    <Button size="sm" variant="secondary" onClick={resend} disabled={loading}>
      {loading ? "Sending..." : "Resend invite"}
    </Button>
  );
}
