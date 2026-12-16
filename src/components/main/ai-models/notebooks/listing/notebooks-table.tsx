"use client";

import {
  listingTableActionsHeaderClass,
  listingTableBodyCellClass,
  listingTableHeaderCellClass,
} from "@/components/common/listing/listing-classes";
import ListingSortHeader from "@/components/common/listing/listing-sort-header";
import ListingStackedCell from "@/components/common/listing/listing-stacked-cell";
import ListingTableHeaderRow from "@/components/common/listing/listing-table-header-row";
import ListingTableShell from "@/components/common/listing/listing-table-shell";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import { useRouter } from "@/i18n/navigation";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import { useState } from "react";
import RequestApprovalSubmitDialog from "@/components/common/approval/request-approval-submit-dialog";
import InlineToast from "@/components/main/infrastructure/gpu-instances/shared/inline-toast";
import { useResourceApprovalFlow } from "@/hooks/use-resource-approval-flow";
import { useNotebooksStore } from "../hooks/use-notebooks-store";
import { format } from "date-fns";
import {
  displayNameFor,
  formatComputeSecondary,
  formatComputeSummary,
  formatEnvironmentName,
  formatNotebookRegion,
} from "../lib/format";
import type { NotebookListingSortKey } from "../lib/listing";
import type { NotebookRecord } from "../mock/types";
import NotebookStatusBadge from "../shared/notebook-status-badge";
import NotebookRowActions from "./notebook-row-actions";

const headerCell = listingTableHeaderCellClass;
const cell = listingTableBodyCellClass;
const rowInteractive =
  "cursor-pointer transition-colors hover:bg-brand-50/50 dark:hover:bg-brand-500/5";

interface NotebooksTableProps {
  rows: NotebookRecord[];
  page: number;
  pageSize: number;
  totalFiltered: number;
  sortKey: NotebookListingSortKey;
  sortDir: "asc" | "desc";
  onSort: (key: NotebookListingSortKey) => void;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

function formatCreatedCell(iso: string) {
  const d = new Date(iso);
  return {
    primary: format(d, "dd MMM yyyy"),
    secondary: format(d, "p"),
  };
}

export default function NotebooksTable({
  rows,
  page,
  pageSize,
  totalFiltered,
  sortKey,
  sortDir,
  onSort,
  onPageChange,
  onPageSizeChange,
}: NotebooksTableProps) {
  const t = useTranslations("aiModels.notebooks.listing.table");
  const router = useRouter();
  const { refreshFromStorage } = useNotebooksStore();
  const { submitResourceApproval, toast, clearToast, approverSummary } =
    useResourceApprovalFlow();
  const [stopTarget, setStopTarget] = useState<NotebookRecord | null>(null);

  return (
    <>
      <InlineToast
        open={toast != null}
        title={toast?.title ?? ""}
        description={toast?.description}
        onDismiss={clearToast}
      />
    <ListingTableShell
      pagination={{
        total: totalFiltered,
        page,
        pageSize,
        onPageChange,
        onPageSizeChange,
      }}
    >
      <Table className="min-w-4xl">
        <ListingTableHeaderRow>
          <TableCell isHeader className={headerCell}>
            <ListingSortHeader
              label={t("notebook")}
              active={sortKey === "notebook"}
              direction={sortDir}
              onClick={() => onSort("notebook")}
            />
          </TableCell>
          <TableCell isHeader className={headerCell}>
            <ListingSortHeader
              label={t("environment")}
              active={sortKey === "environment"}
              direction={sortDir}
              onClick={() => onSort("environment")}
            />
          </TableCell>
          <TableCell isHeader className={headerCell}>{t("compute")}</TableCell>
          <TableCell isHeader className={headerCell}>
            <ListingSortHeader
              label={t("region")}
              active={sortKey === "region"}
              direction={sortDir}
              onClick={() => onSort("region")}
            />
          </TableCell>
          <TableCell isHeader className={headerCell}>
            <ListingSortHeader
              label={t("status")}
              active={sortKey === "status"}
              direction={sortDir}
              onClick={() => onSort("status")}
            />
          </TableCell>
          <TableCell isHeader className={headerCell}>
            <ListingSortHeader
              label={t("created")}
              active={sortKey === "created"}
              direction={sortDir}
              onClick={() => onSort("created")}
            />
          </TableCell>
          <TableCell isHeader className={listingTableActionsHeaderClass}>
            {t("actions")}
          </TableCell>
        </ListingTableHeaderRow>
        <TableBody>
          {rows.map((row) => {
            const created = formatCreatedCell(row.createdAt);
            const computeSecondary = formatComputeSecondary(row);
            return (
              <TableRow
                key={row.id}
                className={rowInteractive}
                onClick={() => router.push(`/ai-models/notebooks/${row.id}`)}
              >
                <TableCell className={cell}>
                  <ListingStackedCell
                    primary={displayNameFor(row)}
                    secondary={`${row.technicalName} · ${row.id}`}
                  />
                </TableCell>
                <TableCell className={cell}>{formatEnvironmentName(row)}</TableCell>
                <TableCell className={cell}>
                  <ListingStackedCell
                    primary={formatComputeSummary(row)}
                    secondary={computeSecondary}
                    primaryClassName="font-normal text-gray-700 dark:text-gray-300"
                  />
                </TableCell>
                <TableCell className={cell}>{formatNotebookRegion(row.regionId)}</TableCell>
                <TableCell className={cell}>
                  <NotebookStatusBadge status={row.status} />
                </TableCell>
                <TableCell className={cell}>
                  <ListingStackedCell
                    primary={created.primary}
                    secondary={created.secondary}
                    primaryClassName="font-normal text-gray-700 dark:text-gray-300"
                  />
                </TableCell>
                <TableCell
                  className={cn(cell, "text-end")}
                  onClick={(event) => event.stopPropagation()}
                >
                  <NotebookRowActions
                    notebook={row}
                    onRequestStop={() => setStopTarget(row)}
                  />
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </ListingTableShell>

      <RequestApprovalSubmitDialog
        open={stopTarget != null}
        onOpenChange={(open) => {
          if (!open) {
            setStopTarget(null);
          }
        }}
        resourceName={stopTarget ? displayNameFor(stopTarget) : ""}
        action="stop"
        resourceKind="notebook"
        approverSummary={
          stopTarget ? approverSummary(stopTarget.projectId) : ""
        }
        onSubmit={(reason) => {
          if (!stopTarget) {
            return;
          }
          submitResourceApproval(
            {
              resourceKind: "notebook",
              resourceId: stopTarget.id,
              resourceName: displayNameFor(stopTarget),
              projectId: stopTarget.projectId,
              action: "stop",
              reason,
            },
            () => {
              refreshFromStorage();
              setStopTarget(null);
            },
          );
        }}
      />
    </>
  );
}