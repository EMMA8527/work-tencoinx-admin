import { z } from "zod";
import { DEFAULT_PAGE_SIZE, PAGE_SIZES } from "@/lib/domain";

/** `?page=` query value: a positive integer, falling back to the first page. */
export const pageParam = z.coerce.number().int().min(1).catch(1);

/** `?pageSize=` query value: one of `PAGE_SIZES`, falling back to the default. */
export const pageSizeParam = z.coerce
  .number()
  .int()
  .refine((n) => (PAGE_SIZES as readonly number[]).includes(n))
  .catch(DEFAULT_PAGE_SIZE);

export function pageWindow(page: number, pageSize: number) {
  return { skip: (page - 1) * pageSize, take: pageSize };
}
