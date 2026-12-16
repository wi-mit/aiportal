"use client";

import ListingPagination from "@/components/common/listing/listing-pagination";
import { listingTableSectionClass } from "@/components/common/listing/listing-classes";
import { cn } from "@/utils";
import type { ReactNode } from "react";

export interface ListingTableShellPaginationProps {
  total: number;
  page: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

interface ListingTableShellProps {
  children: ReactNode;
  toolbar?: ReactNode;
  pagination?: ListingTableShellPaginationProps;
  className?: string;
}

/**
 * Standard resource listing table surface (GPU Instances reference).
 * Bordered card, horizontal scroll, optional unified pagination footer.
 */
export default function ListingTableShell({
  children,
  toolbar,
  pagination,
  className,
}: ListingTableShellProps) {
  return (
    <section className={cn(listingTableSectionClass, "overflow-hidden", className)}>
      {toolbar ? (
        <div className="border-b border-gray-200 px-4 py-4 dark:border-gray-800">{toolbar}</div>
      ) : null}
      <div className="min-w-0 w-full overflow-x-auto [&_table]:w-full">{children}</div>
      {pagination ? (
        <ListingPagination
          total={pagination.total}
          page={pagination.page}
          pageSize={pagination.pageSize}
          onPageChange={pagination.onPageChange}
          onPageSizeChange={pagination.onPageSizeChange}
        />
      ) : null}
    </section>
  );
}