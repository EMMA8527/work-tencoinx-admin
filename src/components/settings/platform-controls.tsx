"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { StatusBadge } from "@/components/shared/status-badge";
import { saveSettings } from "./save-settings";

export function PlatformControls({
  features,
  maintenanceMode,
  maintenanceMessage,
  canManage,
}: {
  features: { key: string; label: string; hint: string; enabled: boolean }[];
  maintenanceMode: boolean;
  maintenanceMessage: string;
  canManage: boolean;
}) {
  const router = useRouter();
  const [saving, setSaving] = useState<string | null>(null);
  const [message, setMessage] = useState(maintenanceMessage);

  async function save(key: string, body: Record<string, unknown>, successMessage: string) {
    setSaving(key);
    const ok = await saveSettings(body, successMessage);
    setSaving(null);
    if (ok) router.refresh();
  }

  return (
    <div className="space-y-4">
      <div className="space-y-3 rounded-xl border border-border bg-muted/40 p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <p className="font-medium">Maintenance mode</p>
              <StatusBadge status={maintenanceMode ? "on" : "off"} />
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Blocks every signed-in customer request and shows the message below in the app.
            </p>
          </div>
          <Switch
            checked={maintenanceMode}
            disabled={!canManage || saving === "maintenanceMode"}
            onCheckedChange={(checked) =>
              save("maintenanceMode", { maintenanceMode: checked }, checked ? "Maintenance mode on" : "Maintenance mode off")
            }
            aria-label="Maintenance mode"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="maintenanceMessage">Maintenance message</Label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Input
              id="maintenanceMessage"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="TenCoinx is currently undergoing maintenance. Please try again later."
              disabled={!canManage}
              maxLength={500}
            />
            <Button
              variant="secondary"
              disabled={!canManage || saving === "maintenanceMessage" || message === maintenanceMessage}
              onClick={() => save("maintenanceMessage", { maintenanceMessage: message }, "Maintenance message saved")}
            >
              {saving === "maintenanceMessage" ? "Saving..." : "Save message"}
            </Button>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {features.map((feature) => (
          <div
            key={feature.key}
            className="flex flex-col gap-3 rounded-xl border border-border bg-muted/40 p-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <div className="flex items-center gap-2">
                <p className="font-medium">{feature.label}</p>
                <StatusBadge status={feature.enabled ? "enabled" : "disabled"} />
              </div>
              <p className="mt-1 text-xs text-muted-foreground">{feature.hint}</p>
            </div>
            <Switch
              checked={feature.enabled}
              disabled={!canManage || saving === feature.key}
              onCheckedChange={(checked) =>
                save(feature.key, { features: { [feature.key]: checked } }, `${feature.label} ${checked ? "enabled" : "disabled"}`)
              }
              aria-label={feature.label}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
