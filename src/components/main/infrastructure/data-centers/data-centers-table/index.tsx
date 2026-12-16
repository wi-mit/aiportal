"use client";

import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ChevronUpDownIcon, EyeIcon, HorizontalDotsIcon } from "@/icons";
import { useTranslations } from "next-intl";
import { dataCenterRows, type DataCenterRow } from "../data";

import {
  listingTableActionsHeaderClass,
  listingTableBodyCellClass,
  listingTableHeaderCellClass,
} from "@/components/common/listing/listing-classes";

const headerCell = listingTableHeaderCellClass;
const bodyCell = listingTableBodyCellClass;

export default function DataCentersTable() {
  const t = useTranslations("manageDataCenters.table");
  const total = dataCenterRows.length;

  return (
    <section className="overflow-hidden rounded-md border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/3">
      <div className="w-full overflow-x-auto" data-slot="data-centers-table">
        <Table className="min-w-160">
          <TableHeader>
            <TableRow className="border-b border-gray-200 bg-gray-50 hover:bg-gray-50 dark:border-gray-800 dark:bg-gray-900/50">
              <SortableHeader label={t("columns.name")} />
              <SortableHeader label={t("columns.location")} />
              <SortableHeader label={t("columns.rows")} />
              <TableCell isHeader className={listingTableActionsHeaderClass}>
                {t("columns.actions")}
              </TableCell>
            </TableRow>
          </TableHeader>
          <TableBody>
            {dataCenterRows.map((row) => (
              <DataCenterTableRow key={row.id} row={row} />
            ))}
          </TableBody>
        </Table>
      </div>
      <div className="border-t border-gray-200 px-3 py-2 text-sm text-gray-500 dark:border-gray-800 dark:text-gray-400">
        {t("rowSummary", { displayed: total, total })}
      </div>
    </section>
  );
}

function SortableHeader({ label }: { label: string }) {
  const t = useTranslations("manageDataCenters.table");

  return (
    <TableCell isHeader className={headerCell}>
      <button
        type="button"
        className="inline-flex items-center gap-1.5 font-medium text-gray-500 hover:text-brand-500 dark:text-gray-400 dark:hover:text-brand-200"
        aria-label={t("sortBy", { column: label })}
      >
        {label}
        <ChevronUpDownIcon className="size-4 text-gray-400" aria-hidden />
      </button>
    </TableCell>
  );
}

function DataCenterTableRow({ row }: { row: DataCenterRow }) {
  const t = useTranslations("manageDataCenters.table");

  return (
    <TableRow className="border-b border-gray-200 last:border-b-0 dark:border-gray-800">
      <TableCell className={bodyCell}>
        <button
          type="button"
          className="font-semibold text-brand-500 hover:text-brand-emphasis-muted"
        >
          {row.name}
        </button>
      </TableCell>
      <TableCell className={`${bodyCell} text-gray-600 dark:text-gray-400`}>
        {row.location}
      </TableCell>
      <TableCell className={bodyCell}>
        <span className="inline-flex items-center gap-2 text-gray-700 dark:text-gray-300">
          <span>{row.rows}</span>
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            className="text-brand-500"
            aria-label={t("viewRows", { name: row.name })}
          >
            <EyeIcon className="size-4" />
          </Button>
        </span>
      </TableCell>
      <TableCell className={`${bodyCell} text-end`}>
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          className="text-brand-500"
          aria-label={t("moreActions")}
        >
          <HorizontalDotsIcon className="size-4" />
        </Button>
      </TableCell>
    </TableRow>
  );
}
