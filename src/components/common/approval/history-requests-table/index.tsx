"use client";

import {
  listingTableBodyCellClass,
  listingTableCompactColumnClass,
  listingTableHeaderCellClass,
  listingTablePrimaryColumnClass,
} from "@/components/common/listing/listing-classes";
import ListingStackedCell from "@/components/common/listing/listing-stacked-cell";
import ListingTableHeaderRow from "@/components/common/listing/listing-table-header-row";
import ListingTableShell from "@/components/common/listing/listing-table-shell";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import type { ApprovalRequest } from "@/lib/approval-requests/types";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";

const headerCell = listingTableHeaderCellClass;
const cell = listingTableBodyCellClass;
const rowInteractive =
  "transition-colors hover:bg-brand-50/50 dark:hover:bg-brand-500/5";

interface HistoryRequestsTableProps {
  rows: ApprovalRequest[];
}

export default function HistoryRequestsTable({ rows }: HistoryRequestsTableProps) {
  const t = useTranslations("configuration.approvalRequests");
  const tCommon = useTranslations("common.approvalRequests");

  return (
    <ListingTableShell className="rounded-none border-0 shadow-none">
      <Table className="min-w-120">
        <ListingTableHeaderRow>
          <TableCell isHeader className={cn(headerCell, listingTablePrimaryColumnClass)}>
            {t("columns.resource")}
          </TableCell>
          <TableCell isHeader className={headerCell}>
            {t("columns.type")}
          </TableCell>
          <TableCell isHeader className={headerCell}>
            {t("columns.action")}
          </TableCell>
          <TableCell isHeader className={headerCell}>
            {t("columns.status")}
          </TableCell>
        </ListingTableHeaderRow>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.id} className={rowInteractive}>
              <TableCell className={cell}>
                <ListingStackedCell primary={row.resourceName} secondary={row.resourceId} />
              </TableCell>
              <TableCell className={cn(cell, listingTableCompactColumnClass)}>
                {tCommon(`resourceKind.${row.resourceKind}`)}
              </TableCell>
              <TableCell className={cn(cell, listingTableCompactColumnClass)}>
                {tCommon(`action.${row.action}`)}
              </TableCell>
              <TableCell className={cn(cell, listingTableCompactColumnClass)}>
                {tCommon(`status.${row.status}`)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </ListingTableShell>
  );
}