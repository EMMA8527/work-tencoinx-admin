import { z } from "zod";
import { apiHandler } from "@/lib/api/handler";
import { API_PERMISSION } from "@/lib/permissions";
import { ADMIN_AUDIT_ACTIONS } from "@/lib/domain";
import { getPlatformControls, updatePlatformControls } from "@/lib/services/platform";

const feePercent = z.number().finite().min(0, "Fee must be zero or more").max(100, "Fee cannot exceed 100%");

export const GET = apiHandler({ permission: API_PERMISSION.SETTINGS_VIEW }, async () => getPlatformControls());

export const PATCH = apiHandler(
  {
    permission: API_PERMISSION.SETTINGS_MANAGE,
    audit: {
      action: ADMIN_AUDIT_ACTIONS.SETTINGS_UPDATE,
      resource: "platform_settings",
      describe: ({ body }) =>
        [
          ...Object.entries(body.features ?? {}).map(([key, on]) => `${key} → ${on ? "on" : "off"}`),
          body.maintenanceMode !== undefined ? `Maintenance mode → ${body.maintenanceMode ? "on" : "off"}` : null,
          body.maintenanceMessage !== undefined ? "Maintenance message updated" : null,
          body.limits ? `Limits: ${Object.entries(body.limits).map(([k, v]) => `${k}=${v}`).join(", ")}` : null,
          ...Object.entries(body.fees ?? {}).map(([key, value]) => `${key} → ${value}%`),
        ]
          .filter(Boolean)
          .join("; "),
      metadata: ({ body }) => body,
    },
    body: z.object({
      features: z.record(z.string(), z.boolean()).optional(),
      maintenanceMode: z.boolean().optional(),
      maintenanceMessage: z.string().max(500).optional(),
      limits: z.record(z.string(), z.number().finite().nonnegative("Limits must be zero or more")).optional(),
      fees: z
        .object({
          fiatWithdrawFeePercent: feePercent.optional(),
          cryptoBuyFeePercent: feePercent.optional(),
          cryptoSellFeePercent: feePercent.optional(),
        })
        .strict()
        .optional(),
    }),
  },
  async ({ body, admin }) => updatePlatformControls(body, admin.email),
);
