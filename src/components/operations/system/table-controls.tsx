"use client";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronUpDownIcon,
  ChevronUpIcon,
} from "@/icons";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";

export type SortDirection = "asc" | "desc";
export type SortState<K extends string> = { key: K; direction: SortDirection } | null;

// Cycles a column through ascending, descending, and unsorted.
export function nextSort<K extends string>(current: SortState<K>, key: K): SortState<K> {
  if (!current || current.key !== key) return { key, direction: "asc" };
  if (current.direction === "asc") return { key, direction: "desc" };
  return null;
}

export function sortRows<T, K extends string>(
  rows: T[],
  sort: SortState<K>,
  compare: (a: T, b: T, key: K) => number,
): T[] {
  if (!sort) return rows;
  const factor = sort.direction === "asc" ? 1 : -1;
  return [...rows].sort((a, b) => compare(a, b, sort.key) * factor);
}

export function paginate<T>(rows: T[], page: number, pageSize: number): T[] {
  const start = (page - 1) * pageSize;
  return rows.slice(start, start + pageSize);
}

export function pageCountFor(total: number, pageSize: number) {
  return Math.max(1, Math.ceil(total / pageSize));
}

export function SortButton({
  label,
  direction,
  onClick,
}: {
  label: string;
  direction: SortDirection | null;
  onClick: () => void;
}) {
  const Icon =
    direction === null ? ChevronUpDownIcon : direction === "asc" ? ChevronUpIcon : ChevronDownIcon;
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200"
    >
      {label}
      <Icon className={cn("size-3.5", direction ? "text-gray-700" : "text-gray-400")} />
    </button>
  );
}

const PAGE_SIZE_OPTIONS = [
  { value: "10", label: "10" },
  { value: "25", label: "25" },
  { value: "50", label: "50" },
];

export function TablePagination({
  total,
  page,
  pageSize,
  onPageChange,
  onPageSizeChange,
}: {
  total: number;
  page: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}) {
  const t = useTranslations("system.pagination");
  const pageCount = pageCountFor(total, pageSize);
  const start = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, total);
  const atStart = page <= 1;
  const atEnd = page >= pageCount;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-200 px-5 py-3 text-xs text-gray-500">
      <span>{t("range", { start, end, total })}</span>
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2">
          <span>{t("rowsPerPage")}</span>
          <Select
            items={PAGE_SIZE_OPTIONS}
            value={String(pageSize)}
            onValueChange={(value) => {
              if (value != null) onPageSizeChange(Number(value));
            }}
          >
            <SelectTrigger className="h-8 min-w-16 rounded-md border-gray-200 bg-white px-2 text-xs text-gray-700 shadow-none">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {PAGE_SIZE_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <span className="text-gray-700">{t("page", { page, pageCount })}</span>
        <div className="flex items-center gap-0.5">
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={t("firstPage")}
            disabled={atStart}
            onClick={() => onPageChange(1)}
            className="size-8 text-gray-500 hover:text-gray-800"
          >
            <span className="flex">
              <ChevronLeftIcon className="size-4" />
              <ChevronLeftIcon className="-ms-2 size-4" />
            </span>
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={t("previousPage")}
            disabled={atStart}
            onClick={() => onPageChange(page - 1)}
            className="size-8 text-gray-500 hover:text-gray-800"
          >
            <ChevronLeftIcon className="size-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={t("nextPage")}
            disabled={atEnd}
            onClick={() => onPageChange(page + 1)}
            className="size-8 text-gray-500 hover:text-gray-800"
          >
            <ChevronRightIcon className="size-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={t("lastPage")}
            disabled={atEnd}
            onClick={() => onPageChange(pageCount)}
            className="size-8 text-gray-500 hover:text-gray-800"
          >
            <span className="flex">
              <ChevronRightIcon className="size-4" />
              <ChevronRightIcon className="-ms-2 size-4" />
            </span>
          </Button>
        </div>
      </div>
    </div>
  );
}
