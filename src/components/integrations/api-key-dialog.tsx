"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { KeyRound } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { updateApiKeysAction } from "@/lib/actions/admin";

export type EditableField = {
  key: string;
  label: string;
  secret: boolean;
  placeholder?: string;
  /** Current value for non-secret fields; secrets are never sent to the browser. */
  value: string;
  isSet: boolean;
};

export function ApiKeyDialog({ provider, fields }: { provider: string; fields: EditableField[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const values = Object.fromEntries(fields.map((f) => [f.key, String(form.get(f.key) ?? "")]));

    setLoading(true);
    const result = await updateApiKeysAction(values);
    setLoading(false);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    toast.success(`${provider} credentials updated`);
    setOpen(false);
    router.refresh();
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="secondary">
          <KeyRound className="h-4 w-4" /> Update keys
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{provider} credentials</DialogTitle>
          <DialogDescription>
            Leave a secret blank to keep the current value. Empty fields fall back to the backend environment variables.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-3">
          {fields.map((field) => (
            <div key={field.key} className="space-y-2">
              <Label htmlFor={field.key}>{field.label}</Label>
              <Input
                id={field.key}
                name={field.key}
                type={field.secret ? "password" : "text"}
                autoComplete="off"
                defaultValue={field.secret ? "" : field.value}
                placeholder={field.secret ? (field.isSet ? "•••••••• (unchanged)" : "Not set") : field.placeholder}
              />
            </div>
          ))}
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Saving..." : "Save credentials"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
