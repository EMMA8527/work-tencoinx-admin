import { apiHandler, objectIdParam } from "@/lib/api/handler";
import { ApiError } from "@/lib/api/errors";
import { API_PERMISSION } from "@/lib/permissions";
import { getTransaction, isTransactionKind } from "@/lib/services/transactions";

export const GET = apiHandler({ permission: API_PERMISSION.CUSTOMERS_VIEW }, async ({ params }) => {
  if (!isTransactionKind(params.kind)) throw ApiError.notFound();
  return getTransaction(params.kind, objectIdParam(params));
});
