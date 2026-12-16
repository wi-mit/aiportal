"use client";

import TableRowActionsMenu from "@/components/common/table-row-actions-menu";
import RequestApprovalSubmitDialog from "@/components/common/approval/request-approval-submit-dialog";
import InlineToast from "@/components/main/infrastructure/gpu-instances/shared/inline-toast";
import {
  listingTableActionsHeaderClass,
  listingTableBodyCellClass,
  listingTableHeaderCellClass,
} from "@/components/common/listing/listing-classes";
import ListingSortHeader from "@/components/common/listing/listing-sort-header";
import ListingStackedCell from "@/components/common/listing/listing-stacked-cell";
import ListingTableHeaderRow from "@/components/common/listing/listing-table-header-row";
import ListingTableShell from "@/components/common/listing/listing-table-shell";
import { appOutlineButtonClass, appPrimaryButtonClass } from "@/components/common/app-button-classes";
import { writeMlJobDraft } from "../lib/draft-storage";
import { buildFormValuesFromJob } from "../lib/schema";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { DropdownMenuItem } from "@/components/ui/dropdown";
import { useResourceApprovalFlow } from "@/hooks/use-resource-approval-flow";
import { Link, useRouter } from "@/i18n/navigation";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { useMlJobsStore } from "../hooks/use-ml-jobs-store";
import {
  computeLabelForJob,
  frameworkLabelForJob,
  type MlJobSortKey,
} from "../lib/listing";
import { compartmentLabelForJob } from "../lib/migrate-job-record";
import type { MlJobRecord } from "../mock/types";
import MlJobStatusBadge from "../shared/ml-job-status-badge";

const headerCell = listingTableHeaderCellClass;
const cell = listingTableBodyCellClass;
const rowInteractive =
  "cursor-pointer transition-colors hover:bg-brand-50/50 dark:hover:bg-brand-500/5";
const STOPPABLE = new Set(["queued", "preparing", "running"]);

function jobDisplayName(job: MlJobRecord) {
  return job.displayName?.trim() || job.name;
}

function formatCreatedAt(iso: string, locale: string): string {
  try {
    return new Intl.DateTimeFormat(locale, {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

interface MlJobsTableProps {
  rows: MlJobRecord[];
  page: number;
  pageSize: number;
  totalFiltered: number;
  sortKey: MlJobSortKey;
  sortDir: "asc" | "desc";
  onSort: (key: MlJobSortKey) => void;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

export default function MlJobsTable({
  rows,
  page,
  pageSize,
  totalFiltered,
  sortKey,
  sortDir,
  onSort,
  onPageChange,
  onPageSizeChange,
}: MlJobsTableProps) {
  const t = useTranslations("mlService.listing");
  const locale = useLocale();
  const router = useRouter();
  const { refreshFromStorage } = useMlJobsStore();
  const { submitResourceApproval, toast, clearToast, approverSummary } =
    useResourceApprovalFlow();

  const [confirm, setConfirm] = useState<{
    job: MlJobRecord;
    action: "stop" | "delete";
  } | null>(null);
  const [approvalTarget, setApprovalTarget] = useState<{
    job: MlJobRecord;
    action: "stop" | "delete";
  } | null>(null);

  const onClone = (job: MlJobRecord) => {
    const draft = buildFormValuesFromJob(job);
    writeMlJobDraft({
      values: draft,
      step: "basic",
      furthestStepIndex: 4,
      savedAt: new Date().toISOString(),
    });
    router.push("/infrastructure/ml-service/create?clone=1");
  };

  function openApprovalFlow() {
    if (!confirm) {
      return;
    }
    setApprovalTarget({ job: confirm.job, action: confirm.action });
    setConfirm(null);
  }

  const dialogCopy =
    confirm?.action === "delete"
      ? {
          title: t("deleteTitle"),
          body: t("deleteBody", { name: jobDisplayName(confirm.job) }),
          ok: t("confirmDelete"),
          destructive: true,
        }
      : confirm
        ? {
            title: t("stopTitle"),
            body: t("stopBody", { name: jobDisplayName(confirm.job) }),
            ok: t("confirmStop"),
            destructive: false,
          }
        : null;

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
        <Table className="min-w-3xl">
          <ListingTableHeaderRow>
            <TableCell isHeader className={headerCell}>
              <ListingSortHeader
                label={t("name")}
                active={sortKey === "name"}
                direction={sortDir}
                onClick={() => onSort("name")}
              />
            </TableCell>
            <TableCell isHeader className={`${headerCell} hidden lg:table-cell`}>
              <ListingSortHeader
                label={t("jobType")}
                active={sortKey === "jobType"}
                direction={sortDir}
                onClick={() => onSort("jobType")}
              />
            </TableCell>
            <TableCell isHeader className={`${headerCell} hidden xl:table-cell`}>
              <ListingSortHeader
                label={t("framework")}
                active={sortKey === "framework"}
                direction={sortDir}
                onClick={() => onSort("framework")}
              />
            </TableCell>
            <TableCell isHeader className={`${headerCell} hidden xl:table-cell`}>
              <ListingSortHeader
                label={t("compute")}
                active={sortKey === "compute"}
                direction={sortDir}
                onClick={() => onSort("compute")}
              />
            </TableCell>
            <TableCell isHeader className={`${headerCell} hidden md:table-cell`}>
              <ListingSortHeader
                label={t("workspace")}
                active={sortKey === "compartment"}
                direction={sortDir}
                onClick={() => onSort("compartment")}
              />
            </TableCell>
            <TableCell isHeader className={headerCell}>
              {t("status")}
            </TableCell>
            <TableCell isHeader className={`${headerCell} hidden sm:table-cell`}>
              <ListingSortHeader
                label={t("createdAt")}
                active={sortKey === "createdAt"}
                direction={sortDir}
                onClick={() => onSort("createdAt")}
              />
            </TableCell>
            <TableCell isHeader className={listingTableActionsHeaderClass}>
              {t("actions")}
            </TableCell>
          </ListingTableHeaderRow>
          <TableBody>
            {rows.length > 0 ? (
              rows.map((job) => (
                <TableRow
                  key={job.id}
                  className={rowInteractive}
                  tabIndex={0}
                  role="link"
                  aria-label={t("viewRow", { name: job.name })}
                  onClick={() => router.push(`/infrastructure/ml-service/${job.id}`)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      router.push(`/infrastructure/ml-service/${job.id}`);
                    }
                  }}
                >
                  <TableCell className={cell}>
                    <ListingStackedCell primary={job.name} secondary={job.id} />
                  </TableCell>
                  <TableCell className={`${cell} hidden lg:table-cell`}>
                    {t(`jobTypes.${job.jobType}`)}
                  </TableCell>
                  <TableCell className={`${cell} hidden xl:table-cell`}>
                    {frameworkLabelForJob(job)}
                  </TableCell>
                  <TableCell className={`${cell} hidden xl:table-cell`}>
                    {computeLabelForJob(job)}
                  </TableCell>
                  <TableCell className={`${cell} hidden md:table-cell`}>
                    {compartmentLabelForJob(job)}
                  </TableCell>
                  <TableCell className={cell}>
                    <MlJobStatusBadge status={job.status} />
                  </TableCell>
                  <TableCell className={`${cell} hidden sm:table-cell`}>
                    {formatCreatedAt(job.createdAt, locale)}
                  </TableCell>
                  <TableCell
                    className={`${cell} text-end`}
                    onClick={(event) => event.stopPropagation()}
                  >
                    <TableRowActionsMenu>
                      <DropdownMenuItem render={<Link href={`/infrastructure/ml-service/${job.id}`} />}>
                        {t("view")}
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        render={
                          <Link href={`/infrastructure/ml-service/${job.id}?tab=metrics`} />
                        }
                      >
                        {t("viewMetrics")}
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        render={<Link href={`/infrastructure/ml-service/${job.id}?tab=logs`} />}
                      >
                        {t("viewLogs")}
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => onClone(job)}>
                        {t("clone")}
                      </DropdownMenuItem>
                      {STOPPABLE.has(job.status) ? (
                        <DropdownMenuItem
                          onClick={() => setConfirm({ job, action: "stop" })}
                        >
                          {t("stop")}
                        </DropdownMenuItem>
                      ) : null}
                      <DropdownMenuItem
                        className="text-brand-magenta-600"
                        onClick={() => setConfirm({ job, action: "delete" })}
                      >
                        {t("delete")}
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => void navigator.clipboard.writeText(job.id)}
                      >
                        {t("copyId")}
                      </DropdownMenuItem>
                    </TableRowActionsMenu>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={8} className="px-6 py-16 text-center">
                  <h2 className="text-base font-semibold text-gray-900 dark:text-white/90">
                    {t("noResultsTitle")}
                  </h2>
                  <p className="mt-2 text-muted-foreground-sm">{t("noResultsBody")}</p>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </ListingTableShell>

      <Dialog open={confirm != null} onOpenChange={() => setConfirm(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{dialogCopy?.title}</DialogTitle>
          </DialogHeader>
          <p className="text-muted-foreground-sm text-sm">{dialogCopy?.body}</p>
          <DialogFooter className="gap-2 sm:gap-2">
            <Button
              type="button"
              variant="outline"
              className={appOutlineButtonClass}
              onClick={() => setConfirm(null)}
            >
              {t("cancel")}
            </Button>
            <Button
              type="button"
              variant={dialogCopy?.destructive ? "destructive" : "brand"}
              className={dialogCopy?.destructive ? undefined : appPrimaryButtonClass}
              onClick={openApprovalFlow}
            >
              {dialogCopy?.ok}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <RequestApprovalSubmitDialog
        open={approvalTarget != null}
        onOpenChange={(open) => {
          if (!open) {
            setApprovalTarget(null);
          }
        }}
        resourceName={approvalTarget ? jobDisplayName(approvalTarget.job) : ""}
        action={approvalTarget?.action ?? "stop"}
        resourceKind="ml_job"
        approverSummary={
          approvalTarget ? approverSummary(approvalTarget.job.compartmentId) : ""
        }
        onSubmit={(reason) => {
          if (!approvalTarget) {
            return;
          }
          const { job, action } = approvalTarget;
          submitResourceApproval(
            {
              resourceKind: "ml_job",
              resourceId: job.id,
              resourceName: jobDisplayName(job),
              projectId: job.compartmentId,
              action,
              reason,
            },
            () => {
              refreshFromStorage();
              setApprovalTarget(null);
            },
          );
        }}
      />
    </>
  );
}