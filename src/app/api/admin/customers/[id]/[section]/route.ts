import { z } from "zod";
import { apiHandler, objectIdParam } from "@/lib/api/handler";
import { ApiError } from "@/lib/api/errors";
import { pageParam, pageSizeParam } from "@/lib/api/pagination";
import { API_PERMISSION } from "@/lib/permissions";
import { CUSTOMER_RECORD_SECTIONS, type CustomerRecordSection } from "@/lib/services/customers";

export const GET = apiHandler(
  { permission: API_PERMISSION.CUSTOMERS_VIEW, query: z.object({ page: pageParam, pageSize: pageSizeParam }) },
  async ({ params, query }) => {
    const section = params.section as CustomerRecordSection;
    if (!Object.hasOwn(CUSTOMER_RECORD_SECTIONS, section)) throw ApiError.notFound();
    return CUSTOMER_RECORD_SECTIONS[section](objectIdParam(params), query);
  },
);
