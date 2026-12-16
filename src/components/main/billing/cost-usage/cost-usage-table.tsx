"use client";

import ListingStackedCell from "@/components/common/listing/listing-stacked-cell";
import ListingTableHeaderRow from "@/components/common/listing/listing-table-header-row";
import ListingTableShell from "@/components/common/listing/listing-table-shell";
import {
  listingTableBodyCellClass,
  listingTableEmphasisClass,
  listingTableHeaderCellClass,
} from "@/components/common/listing/listing-classes";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import { getRegionLabel } from "@/components/main/infrastructure/gpu-instances/lib/compatibility";
import { Link } from "@/i18n/navigation";
import { cn } from "@/utils";
import { useFormatter, useTranslations } from "next-intl";
import { formatTableMoney, formatTableRateCompact } from "../lib/demo-display";
import { usageResourceDetailHref } from "../lib/resource-links";
import { portalServiceKeyFromUsage, portalServiceMessageKey } from "../lib/service-labels";
import type { BillingCurrency, UsageRecord } from "../mock/types";

const headerCell = listingTableHeaderCellClass;
const cell = listingTableBodyCellClass;

interface CostUsageTableProps {
  rows: UsageRecord[];
  currency: BillingCurrency;
  page: number;
  pageSize: number;
  totalFiltered: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  onRowClick: (row: UsageRecord) => void;
}

export default function CostUsageTable({
  rows,
  currency,
  page,
  pageSize,
  totalFiltered,
  onPageChange,
  onPageSizeChange,
  onRowClick,
}: CostUsageTableProps) {
  const t = useTranslations("billing.costUsage");
  const tPortal = useTranslations("billing.portalServices");
  const format = useFormatter();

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
          <TableCell isHeader className={cn(headerCell, "min-w-32")}>
            {t("col.service")}
          </TableCell>
          <TableCell isHeader className={cn(headerCell, "min-w-40")}>
            {t("col.resource")}
          </TableCell>
          <TableCell isHeader className={cn(headerCell, "whitespace-nowrap")}>
            {t("col.region")}
          </TableCell>
          <TableCell isHeader className={headerCell}>
            {t("col.meter")}
          </TableCell>
          <TableCell isHeader className={cn(headerCell, "whitespace-nowrap")}>
            {t("col.quantity")}
          </TableCell>
          <TableCell isHeader className={headerCell}>
            {t("col.rate")}
          </TableCell>
          <TableCell isHeader className={cn(headerCell, "text-end whitespace-nowrap")}>
            {t("col.cost")}
          </TableCell>
          <TableCell isHeader className={cn(headerCell, "whitespace-nowrap")}>
            {t("col.period")}
          </TableCell>
        </ListingTableHeaderRow>
        <TableBody>
          {rows.map((row) => {
            const href = usageResourceDetailHref(row.resourceId);
            const regionLabel = getRegionLabel(row.regionId);
            const primary = href ? (
              <Link
                href={href}
                onClick={(e) => e.stopPropagation()}
                className={cn(listingTableEmphasisClass, "hover:underline")}
              >
                {row.resourceNameSnapshot}
              </Link>
            ) : (
              <span className={listingTableEmphasisClass}>{row.resourceNameSnapshot}</span>
            );
            return (
              <TableRow
                key={row.id}
                className="cursor-pointer transition-colors hover:bg-brand-50/40 dark:hover:bg-brand-500/5"
                onClick={() => onRowClick(row)}
              >
                <TableCell className={cell}>
                  {tPortal(portalServiceMessageKey(portalServiceKeyFromUsage(row)))}
                </TableCell>
                <TableCell className={cell}>
                  <ListingStackedCell
                    primary={primary}
                    secondary={row.resourceId}
                    secondaryClassName="font-mono"
                  />
                </TableCell>
                <TableCell className={cn(cell, "whitespace-nowrap")} title={regionLabel}>
                  {regionLabel}
                </TableCell>
                <TableCell className={cell}>{row.meterType}</TableCell>
                <TableCell className={cn(cell, "whitespace-nowrap tabular-nums")}>
                  <span className="font-medium">{row.quantity}</span>
                  <span className="text-muted-foreground-xs ms-1.5 text-xs">{row.unit}</span>
                </TableCell>
                <TableCell
                  className={cn(cell, "tabular-nums")}
                  title={row.rateBasis}
                >
                  <span className="text-muted-foreground-sm block whitespace-nowrap text-xs">
                    {formatTableRateCompact(currency, row.rateBasis)}
                  </span>
                </TableCell>
                <TableCell className={cn(cell, "text-end font-medium whitespace-nowrap tabular-nums")}>
                  {formatTableMoney(currency)}
                </TableCell>
                <TableCell className={cn(cell, "whitespace-nowrap text-sm")}>
                  {format.dateTime(new Date(row.usageStart), { dateStyle: "short" })} –{" "}
                  {format.dateTime(new Date(row.usageEnd), { dateStyle: "short" })}
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </ListingTableShell>
  );
}