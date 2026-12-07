import { Pager } from "@/components/design/primitives";

/** Pagination footer for pages built from `DataTable`; same controls as the in-card `Pager`. */
export function Pagination(props: {
  page: number;
  pageSize: number;
  total: number;
  basePath: string;
  query?: Record<string, string | undefined>;
  pageParam?: string;
  noun?: string;
}) {
  return <Pager {...props} standalone />;
}
