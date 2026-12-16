"use client";

import TableRowActionsMenu from "@/components/common/table-row-actions-menu";
import {
  listingTableActionsHeaderClass,
  listingTableBodyCellClass,
  listingTableEmphasisClass,
  listingTableHeaderCellClass,
} from "@/components/common/listing/listing-classes";
import ListingTableHeaderRow from "@/components/common/listing/listing-table-header-row";
import ListingTableShell from "@/components/common/listing/listing-table-shell";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import { DropdownMenuItem } from "@/components/ui/dropdown";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import { formatTableRateCompact } from "../lib/demo-display";
import { portalServiceKeyFromRate, portalServiceMessageKey } from "../lib/service-labels";
import type { BillingCurrency, BillingRate, BillingRateStatus } from "../mock/types";

const headerCell = listingTableHeaderCellClass;
const cell = listingTableBodyCellClass;

interface RatesTableProps {
  displayCurrency: BillingCurrency;
  rows: BillingRate[];
  page: number;
  pageSize: number;
  totalFiltered: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  onViewMore: (rate: BillingRate) => void;
  onEdit: (rate: BillingRate) => void;
  onDelete: (id: string) => void;
}

function statusColor(status: BillingRateStatus): "success" | "warning" | "error" {
  if (status === "active") return "success";
  if (status === "scheduled") return "warning";
  return "error";
}

export default function RatesTable({
  displayCurrency,
  rows,
  page,
  pageSize,
  totalFiltered,
  onPageChange,
  onPageSizeChange,
  onViewMore,
  onEdit,
  onDelete,
}: RatesTableProps) {
  const t = useTranslations("billing.rates");
  const tPortal = useTranslations("billing.portalServices");
  const tCommon = useTranslations("common");

  return (
    <ListingTableShell
      pagination={{
        total: totalFiltered,
        page,
        pageSize,
        onPageChange,
        onPageSizeChange,
      }}
    >
      <Table className="w-full min-w-3xl">
        <ListingTableHeaderRow>
          <TableCell isHeader className={cn(headerCell, "w-[26%]")}>
            {t("col.sku")}
          </TableCell>
          <TableCell isHeader className={cn(headerCell, "w-[18%]")}>
            {t("col.service")}
          </TableCell>
          <TableCell isHeader className={cn(headerCell, "w-[32%]")}>
            {t("col.rate")}
          </TableCell>
          <TableCell isHeader className={cn(headerCell, "w-[16%]")}>
            {t("col.status")}
          </TableCell>
          <TableCell isHeader className={listingTableActionsHeaderClass}>
            <span className="sr-only">{t("col.actions")}</span>
          </TableCell>
        </ListingTableHeaderRow>
        <TableBody>
          {rows.map((rate) => (
            <TableRow
              key={rate.id}
              className="cursor-pointer transition-colors hover:bg-brand-50/40 dark:hover:bg-brand-500/5"
              onClick={() => onViewMore(rate)}
            >
              <TableCell className={cell}>
                <span className={cn(listingTableEmphasisClass, "font-mono text-xs")}>
                  {rate.id}
                </span>
              </TableCell>
              <TableCell className={cn(cell, "truncate")}>
                {tPortal(portalServiceMessageKey(portalServiceKeyFromRate(rate)))}
              </TableCell>
              <TableCell className={cn(cell, "whitespace-nowrap")} title={rate.rateBasis}>
                <span className="text-muted-foreground-sm text-xs tabular-nums">
                  {formatTableRateCompact(displayCurrency, rate.rateBasis)}
                </span>
              </TableCell>
              <TableCell className={cell}>
                <Badge variant="light" color={statusColor(rate.status)} size="sm">
                  {t(`status.${rate.status}`)}
                </Badge>
              </TableCell>
              <TableCell className={cn(cell, "text-end")} onClick={(e) => e.stopPropagation()}>
                <TableRowActionsMenu>
                  <DropdownMenuItem onClick={() => onViewMore(rate)}>
                    {tCommon("viewMore")}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => onEdit(rate)}>{t("edit")}</DropdownMenuItem>
                  <DropdownMenuItem variant="destructive" onClick={() => onDelete(rate.id)}>
                    {t("delete")}
                  </DropdownMenuItem>
                </TableRowActionsMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </ListingTableShell>
  );
}