import { z } from "zod";
import { apiHandler, objectIdParam } from "@/lib/api/handler";
import { API_PERMISSION } from "@/lib/permissions";
import { ADMIN_AUDIT_ACTIONS } from "@/lib/domain";
import { updateCustomerControls } from "@/lib/services/customers";

export const PATCH = apiHandler(
  {
    permission: API_PERMISSION.CUSTOMERS_MANAGE,
    audit: {
      action: ADMIN_AUDIT_ACTIONS.CUSTOMER_UPDATE,
      resource: "customer",
      describe: ({ body }) =>
        [
          body.accountStatus ? `Account status → ${body.accountStatus}` : null,
          body.kycLevel !== undefined ? `KYC tier → ${body.kycLevel}` : null,
          ...Object.entries(body.features ?? {}).map(([key, on]) => `${key} → ${on ? "on" : "off"}`),
        ]
          .filter(Boolean)
          .join(", "),
      metadata: ({ body }) => body,
    },
    body: z.object({
      accountStatus: z.enum(["ACTIVE", "SUSPENDED", "FROZEN"]).optional(),
      kycLevel: z.number().int().min(0).max(2).optional(),
      features: z
        .object({
          fiatDepositsEnabled: z.boolean(),
          fiatWithdrawalsEnabled: z.boolean(),
          fiatSendEnabled: z.boolean(),
          cryptoDepositsEnabled: z.boolean(),
          cryptoWithdrawalsEnabled: z.boolean(),
          tradingEnabled: z.boolean(),
        })
        .partial()
        .optional(),
    }),
  },
  async ({ params, body }) => {
    await updateCustomerControls(objectIdParam(params), body);
  },
);
