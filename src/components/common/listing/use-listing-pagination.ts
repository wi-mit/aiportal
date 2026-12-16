"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

export const DEFAULT_LISTING_PAGE_SIZE = 10;

export function useListingPagination<T>(
  rows: T[],
  options?: {
    defaultPageSize?: number;
    /** Reset to page 1 when any dep changes (e.g. filter signature) */
    resetDeps?: unknown[];
  },
) {
  const defaultPageSize = options?.defaultPageSize ?? DEFAULT_LISTING_PAGE_SIZE;
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(defaultPageSize);

  useEffect(() => {
    setPage(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- intentional filter reset
  }, [...(options?.resetDeps ?? []), pageSize]);

  useEffect(() => {
    const maxPage = Math.max(1, Math.ceil(rows.length / pageSize));
    if (page > maxPage) {
      setPage(maxPage);
    }
  }, [rows.length, page, pageSize]);

  const pageRows = useMemo(() => {
    const startIdx = (page - 1) * pageSize;
    return rows.slice(startIdx, startIdx + pageSize);
  }, [page, pageSize, rows]);

  const onPageSizeChange = useCallback((size: number) => {
    setPageSize(size);
    setPage(1);
  }, []);

  return {
    page,
    pageSize,
    setPage,
    setPageSize,
    onPageSizeChange,
    pageRows,
    total: rows.length,
  };
}