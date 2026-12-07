import { apiHandler } from "@/lib/api/handler";
import { ApiError } from "@/lib/api/errors";
import { API_PERMISSION } from "@/lib/permissions";
import { ADMIN_AUDIT_ACTIONS } from "@/lib/domain";
import { getCurrency, updateCurrency } from "@/lib/services/currencies";
import { fiatCurrencySchema, isCurrencyConfigId } from "@/lib/validation/currency";

function currencyIdParam(params: Record<string, string>) {
  const id = params.id;
  if (!id || !isCurrencyConfigId(id)) throw ApiError.notFound();
  return id;
}

export const GET = apiHandler({ permission: API_PERMISSION.SETTINGS_VIEW }, async ({ params }) =>
  getCurrency(currencyIdParam(params)),
);

export const PATCH = apiHandler(
  {
    permission: API_PERMISSION.SETTINGS_MANAGE,
    body: fiatCurrencySchema,
    audit: {
      action: ADMIN_AUDIT_ACTIONS.CURRENCY_UPDATE,
      resource: "fiat_currency",
      describe: ({ body }) => `Updated ${body.country} (${body.isActive ? "active" : "inactive"})`,
      metadata: ({ body }) => body,
    },
  },
  async ({ params, body, admin }) => {
    await updateCurrency(currencyIdParam(params), body, admin.email);
  },
);
