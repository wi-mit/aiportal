"use client";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ChevronLeftIcon, ChevronRightIcon } from "@/icons";
import { useTranslations } from "next-intl";

const PAGE_SIZES = [10, 25, 50] as const;

function pageCount(total: number, pageSize: number) {
  return Math.max(1, Math.ceil(total / pageSize));
}

interface ListingPaginationProps {
  total: number;
  page: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

export default function ListingPagination({
  total,
  page,
  pageSize,
  onPageChange,
  onPageSizeChange,
}: ListingPaginationProps) {
  const t = useTranslations("common.listing.pagination");
  const pages = pageCount(total, pageSize);
  const start = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, total);
  const shownOnPage = total === 0 ? 0 : end - start + 1;

  if (total <= pageSize && total > 0) {
    return (
      <p className="border-t border-gray-200 px-4 py-2 text-xs text-gray-500 dark:border-gray-800">
        {t("resultSummary", { shown: total, total })}
      </p>
    );
  }

  return (
    <div className="flex flex-nowrap items-center justify-between gap-4 overflow-x-auto border-t border-gray-200 px-4 py-2 text-xs text-gray-500 dark:border-gray-800">
      <span className="shrink-0 whitespace-nowrap">
        {t("resultSummary", { shown: shownOnPage, total })}
      </span>
      <div className="flex shrink-0 flex-nowrap items-center gap-4">
        <div className="flex shrink-0 flex-nowrap items-center gap-2">
          <span className="whitespace-nowrap">{t("rowsPerPage")}</span>
          <Select
            items={PAGE_SIZES.map((n) => ({ value: String(n), label: String(n) }))}
            value={String(pageSize)}
            onValueChange={(v) => v && onPageSizeChange(Number(v))}
          >
            <SelectTrigger className="h-8 min-w-16 rounded-md border-gray-200 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {PAGE_SIZES.map((n) => (
                <SelectItem key={n} value={String(n)}>
                  {n}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex shrink-0 flex-nowrap items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
            aria-label={t("previous")}
          >
            <ChevronLeftIcon className="size-4 rtl:rotate-180" />
          </Button>
          <span className="min-w-16 shrink-0 whitespace-nowrap text-center text-gray-700 dark:text-gray-300">
            {t("page", { page, pages })}
          </span>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            disabled={page >= pages}
            onClick={() => onPageChange(page + 1)}
            aria-label={t("next")}
          >
            <ChevronRightIcon className="size-4 rtl:rotate-180" />
          </Button>
        </div>
      </div>
    </div>
  );
}