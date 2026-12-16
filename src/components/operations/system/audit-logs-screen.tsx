"use client";

import { formatTimestamp } from "@/components/operations/user-management/data";
import { appOutlineButtonClass } from "@/components/common/app-button-classes";
import { Button } from "@/components/ui/button";
import { cn } from "@/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ChevronRightIcon, FilterIcon, RegenerateIcon } from "@/icons";
import OperationsPageHero from "@/components/operations/operations-page-hero";
import OperationsPageShell from "@/components/operations/operations-page-shell";
import { configurationNestedCrumbs } from "@/components/operations/operations-crumbs";
import { useTranslations } from "next-intl";
import { Fragment, useMemo, useState } from "react";
import { AUDIT_LOGS, type AuditLog } from "./data";
import {
  SortButton,
  TablePagination,
  nextSort,
  pageCountFor,
  paginate,
  sortRows,
  type SortState,
} from "./table-controls";

type SortKey = "date" | "user" | "event";

const CATEGORY_KEYS = ["audit", "security", "system"] as const;
const RANGE_KEYS = ["day", "week", "month"] as const;

function compareLogs(a: AuditLog, b: AuditLog, key: SortKey): number {
  switch (key) {
    case "date":
      return a.date.getTime() - b.date.getTime();
    case "user":
      return a.user.localeCompare(b.user);
    case "event":
      return a.event.localeCompare(b.event);
  }
}

const selectTriggerClass =
  "h-10 w-48 rounded-md border-gray-200 bg-white text-gray-700 shadow-none";

export default function AuditLogsScreen() {
  const t = useTranslations("system.auditLogs");
  const tCommon = useTranslations("operations.common");
  const [category, setCategory] = useState<string>("audit");
  const [range, setRange] = useState<string>("week");
  const [sort, setSort] = useState<SortState<SortKey>>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const categoryItems = CATEGORY_KEYS.map((key) => ({
    value: key,
    label: t(`categories.${key}`),
  }));
  const rangeItems = RANGE_KEYS.map((key) => ({
    value: key,
    label: t(`ranges.${key}`),
  }));

  const rows = useMemo(() => sortRows(AUDIT_LOGS, sort, compareLogs), [sort]);
  const pageCount = pageCountFor(rows.length, pageSize);
  const safePage = Math.min(page, pageCount);
  const visible = paginate(rows, safePage, pageSize);

  const reset = () => {
    setSort(null);
    setPage(1);
    setExpandedId(null);
  };

  const columns: { key: SortKey; label: string }[] = [
    { key: "date", label: t("columns.date") },
    { key: "user", label: t("columns.user") },
    { key: "event", label: t("columns.event") },
  ];

  return (
    <OperationsPageShell>
        <OperationsPageHero
          title={t("title")}
          subtitle={t("subtitle")}
          crumbs={configurationNestedCrumbs(
            tCommon("crumbs.home"),
            tCommon("crumbs.configuration"),
            tCommon("crumbs.system"),
            t("title"),
          )}
        />

        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-wrap items-end gap-4">
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-gray-600">{t("category")}</span>
              <Select
                items={categoryItems}
                value={category}
                onValueChange={(value) => {
                  if (value != null) setCategory(value);
                }}
              >
                <SelectTrigger className={selectTriggerClass}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {categoryItems.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-gray-600">{t("timeRange")}</span>
              <Select
                items={rangeItems}
                value={range}
                onValueChange={(value) => {
                  if (value != null) setRange(value);
                }}
              >
                <SelectTrigger className={selectTriggerClass}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {rangeItems.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button
              type="button"
              variant="outline"
              className={cn(appOutlineButtonClass, "h-10 gap-2 shadow-none")}
            >
              <FilterIcon className="size-4" />
              {t("filters")}
            </Button>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={t("refresh")}
            onClick={reset}
            className="text-gray-500 hover:text-gray-800"
          >
            <RegenerateIcon className="size-4" />
          </Button>
        </div>

        <div className="mt-4 overflow-x-auto rounded-md border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/3">
          <Table>
            <TableHeader className="bg-gray-50">
              <TableRow>
                <TableCell isHeader className="w-12 border-b border-gray-200 px-5 py-3" />
                {columns.map((column) => (
                  <TableCell
                    key={column.key}
                    isHeader
                    className="border-b border-gray-200 px-5 py-3 text-start"
                  >
                    <SortButton
                      label={column.label}
                      direction={sort?.key === column.key ? sort.direction : null}
                      onClick={() => {
                        setSort((current) => nextSort(current, column.key));
                        setPage(1);
                      }}
                    />
                  </TableCell>
                ))}
                <TableCell
                  isHeader
                  className="border-b border-gray-200 px-5 py-3 text-start text-xs font-semibold text-gray-500"
                >
                  {t("columns.partner")}
                </TableCell>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visible.map((log) => {
                const isOpen = expandedId === log.id;
                return (
                  <Fragment key={log.id}>
                    <TableRow className="border-b border-gray-100 hover:bg-gray-50/60">
                      <TableCell className="px-5 py-4">
                        <button
                          type="button"
                          aria-label={t("expand")}
                          aria-expanded={isOpen}
                          onClick={() => setExpandedId(isOpen ? null : log.id)}
                          className="flex size-7 items-center justify-center rounded-md text-gray-500 hover:bg-gray-100 hover:text-gray-800"
                        >
                          <ChevronRightIcon
                            className={cn("size-4 transition-transform duration-200", isOpen && "rotate-90")}
                          />
                        </button>
                      </TableCell>
                      <TableCell className="whitespace-nowrap px-5 py-4 font-mono text-xs text-gray-700">
                        {formatTimestamp(log.date, "")}
                      </TableCell>
                      <TableCell className="px-5 py-4">
                        <div className="flex flex-col">
                          <span className="text-sm font-semibold text-gray-800">{log.user}</span>
                          <span className="text-[11px] font-medium tracking-wide text-gray-500 uppercase">
                            {log.channel}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="px-5 py-4">
                        <div className="flex flex-col">
                          <span className="text-sm font-semibold text-gray-800">{log.event}</span>
                          <span className="text-xs text-gray-500">{log.description}</span>
                        </div>
                      </TableCell>
                      <TableCell className="px-5 py-4 text-sm text-gray-700">{log.partner}</TableCell>
                    </TableRow>
                    {isOpen ? (
                      <TableRow className="border-b border-gray-100 bg-gray-50">
                        <TableCell colSpan={5} className="px-5 py-4">
                          <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-xs sm:grid-cols-4">
                            <DetailItem label={t("detail.user")} value={log.user} />
                            <DetailItem label={t("detail.event")} value={log.event} />
                            <DetailItem label={t("detail.channel")} value={log.channel} />
                            <DetailItem label={t("detail.partner")} value={log.partner} />
                          </dl>
                        </TableCell>
                      </TableRow>
                    ) : null}
                  </Fragment>
                );
              })}
            </TableBody>
          </Table>
          <TablePagination
            total={rows.length}
            page={safePage}
            pageSize={pageSize}
            onPageChange={setPage}
            onPageSizeChange={(size) => {
              setPageSize(size);
              setPage(1);
            }}
          />
        </div>
    </OperationsPageShell>
  );
}

function DetailItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="text-gray-500">{label}</dt>
      <dd className="font-medium text-gray-800">{value}</dd>
    </div>
  );
}
