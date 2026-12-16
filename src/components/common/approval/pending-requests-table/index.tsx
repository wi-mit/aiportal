"use client";

import {
  appBrandOutlineButtonClass,
  appPrimaryButtonClass,
} from "@/components/common/app-button-classes";
import {
  listingTableBodyCellClass,
  listingTableCompactColumnClass,
  listingTableHeaderCellClass,
  listingTablePrimaryColumnClass,
} from "@/components/common/listing/listing-classes";
import ListingStackedCell from "@/components/common/listing/listing-stacked-cell";
import ListingTableHeaderRow from "@/components/common/listing/listing-table-header-row";
import ListingTableShell from "@/components/common/listing/listing-table-shell";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import type { ApprovalRequest } from "@/lib/approval-requests/types";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import { useState } from "react";
import ApprovalDecisionConfirmDialog, {
  type ApprovalDecisionKind,
} from "../approval-decision-confirm-dialog";

const headerCell = listingTableHeaderCellClass;
const cell = listingTableBodyCellClass;
const rowInteractive =
  "transition-colors hover:bg-brand-50/50 dark:hover:bg-brand-500/5";

const pairedRowActionClass =
  "h-10 min-h-10 max-h-10 shrink-0 px-4 py-0 leading-none";

interface PendingRequestsTableProps {
  rows: ApprovalRequest[];
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
}

export default function PendingRequestsTable({
  rows,
  onApprove,
  onReject,
}: PendingRequestsTableProps) {
  const t = useTranslations("configuration.approvalRequests");
  const tCommon = useTranslations("common.approvalRequests");
  const [confirm, setConfirm] = useState<{
    decision: ApprovalDecisionKind;
    request: ApprovalRequest;
  } | null>(null);

  function closeConfirm() {
    setConfirm(null);
  }

  function handleConfirm() {
    if (!confirm) {
      return;
    }
    if (confirm.decision === "approve") {
      onApprove(confirm.request.id);
    } else {
      onReject(confirm.request.id);
    }
    closeConfirm();
  }

  return (
    <>
      <ApprovalDecisionConfirmDialog
        open={confirm !== null}
        onOpenChange={(open) => {
          if (!open) {
            closeConfirm();
          }
        }}
        decision={confirm?.decision ?? null}
        request={confirm?.request ?? null}
        onConfirm={handleConfirm}
      />
    <ListingTableShell className="rounded-none border-0 shadow-none">
      <Table className="min-w-200">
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
            {t("columns.requestedBy")}
          </TableCell>
          <TableCell isHeader className={cn(headerCell, "min-w-36")}>
            {t("columns.reason")}
          </TableCell>
          <TableCell isHeader className={cn(headerCell, "min-w-44")}>
            {t("columns.approvers")}
          </TableCell>
          <TableCell isHeader className={cn(headerCell, "min-w-48")}>
            <div className="flex flex-wrap items-center justify-end gap-2">
              <span className="text-sm font-medium text-muted-foreground">
                {t("columns.actions")}
              </span>
            </div>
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
                {row.requesterName}
              </TableCell>
              <TableCell className={cell}>
                <span className="text-muted-foreground-sm">
                  {row.reason?.trim() ? row.reason : "—"}
                </span>
              </TableCell>
              <TableCell className={cell}>
                <span className="text-muted-foreground-xs">
                  {row.approvers.map((a) => a.name).join(", ")}
                </span>
              </TableCell>
              <TableCell className={cell}>
                <div className="flex flex-wrap items-center justify-end gap-2">
                  <Button
                    type="button"
                    variant="brandOutline"
                    className={cn(appBrandOutlineButtonClass, pairedRowActionClass)}
                    onClick={() => setConfirm({ decision: "reject", request: row })}
                  >
                    {t("reject")}
                  </Button>
                  <Button
                    type="button"
                    variant="brand"
                    className={cn(appPrimaryButtonClass, pairedRowActionClass)}
                    onClick={() => setConfirm({ decision: "approve", request: row })}
                  >
                    {t("approve")}
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </ListingTableShell>
    </>
  );
}