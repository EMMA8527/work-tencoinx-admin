import { apiHandler, objectIdParam } from "@/lib/api/handler";
import { API_PERMISSION } from "@/lib/permissions";
import { getCustomer } from "@/lib/services/customers";

export const GET = apiHandler({ permission: API_PERMISSION.CUSTOMERS_VIEW }, async ({ params }) =>
  getCustomer(objectIdParam(params)),
);
