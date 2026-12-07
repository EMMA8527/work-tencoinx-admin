"use client";

import { useRouter } from "next/navigation";
import { PAGE_SIZES } from "@/lib/domain";
import styles from "./design.module.css";

export function PageSizeSelect({
  value,
  basePath,
  query,
  pageParam,
  sizeParam,
}: {
  value: number;
  basePath: string;
  query: Record<string, string | undefined>;
  pageParam: string;
  sizeParam: string;
}) {
  const router = useRouter();

  function change(size: string) {
    const params = new URLSearchParams();
    Object.entries(query).forEach(([key, v]) => {
      if (v && key !== pageParam && key !== sizeParam) params.set(key, v);
    });
    params.set(sizeParam, size);
    router.push(`${basePath}?${params.toString()}`, { scroll: false });
  }

  return (
    <label className={styles.pageSize}>
      Rows per page
      <select value={value} onChange={(e) => change(e.target.value)} aria-label="Rows per page">
        {PAGE_SIZES.map((size) => (
          <option key={size} value={size}>
            {size}
          </option>
        ))}
      </select>
    </label>
  );
}
