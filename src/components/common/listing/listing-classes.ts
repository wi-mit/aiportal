import { cn } from "@/utils";

export const listingToolbarControlClass =
  "h-11 min-h-11 shrink-0 rounded-md border border-gray-200 bg-white py-2.5 text-sm shadow-theme-xs data-[size=default]:h-11 data-[size=default]:min-h-11 dark:border-gray-700 dark:bg-gray-900";

const listingTableCellPadding = "px-4 py-3";

const listingTableHeaderBase = cn(
  listingTableCellPadding,
  "text-start text-sm font-medium text-muted-foreground",
);

export const listingTableHeaderCellClass = cn(
  listingTableHeaderBase,
  "align-middle text-start",
);

/** Sortable header control (padding lives on the parent th/td). */
export const listingTableSortButtonClass =
  "flex w-full min-w-0 items-center justify-start gap-1 text-start text-sm font-medium text-muted-foreground hover:text-brand-600 dark:hover:text-brand-200";

/** Primary name column — keeps readable width without forcing table-fixed. */
export const listingTablePrimaryColumnClass = "min-w-44 max-w-sm";

/** Spec columns — single-line values; column still sizes from content (no w-px). */
export const listingTableCompactColumnClass = "whitespace-nowrap";

/** @deprecated Prefer listingTableHeaderCellClass for table headers (GPU listing standard). */
export const listingTableHeaderClass = listingTableHeaderCellClass;

export const listingTableBodyCellClass = cn(
  listingTableCellPadding,
  "align-middle text-sm text-gray-700 dark:text-gray-300",
);

export const listingTableActionsHeaderClass = cn(
  listingTableHeaderCellClass,
  "w-16 min-w-16 text-start",
);

export const listingTableSectionClass = "app-surface-table";

/** Primary column title / link emphasis (readable in dark mode). */
export const listingTableEmphasisClass = "text-brand-emphasis font-semibold";