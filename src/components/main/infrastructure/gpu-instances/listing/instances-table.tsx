"use client";

import { Button } from "@/components/ui/button";
import {
  gpuButtonClassName,
  gpuOutlineActionClass,
  gpuPrimaryActionClass,
} from "../shared/gpu-button-classes";
import ActionButtonWithLoader from "../shared/action-button-with-loader";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { CopyIcon } from "@/icons";
import { useRouter } from "@/i18n/navigation";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import ServiceRestartFlowDialogs from "@/components/common/lifecycle/service-restart-flow-dialogs";
import { useServiceRestartFlow } from "@/components/common/lifecycle/use-service-restart-flow";
import { useCallback, useRef, useState } from "react";
import RequestApprovalSubmitDialog from "@/components/common/approval/request-approval-submit-dialog";
import InlineToast from "../shared/inline-toast";
import { useResourceApprovalFlow } from "@/hooks/use-resource-approval-flow";
import { useGpuInstancesStore } from "../hooks/use-gpu-instances-store";
import { useInstanceLifecycle } from "../hooks/use-instance-lifecycle";
import { getInstanceDisplayName } from "../lib/instance-record";
import { formatGpuConfig, formatRegion } from "../lib/format-instance";
import type { GpuListingSortKey } from "../lib/listing-filter";
import type { GpuInstanceRecord } from "../mock/types";
import GpuInstanceStatusBadge from "../shared/gpu-instance-status-badge";
import EditDisplayNameDialog from "../details/edit-display-name-dialog";
import InstanceRowActions, { type InstanceRowAction } from "./instance-row-actions";
import ListingSortHeader from "@/components/common/listing/listing-sort-header";
import ListingStackedCell from "@/components/common/listing/listing-stacked-cell";
import ListingTableHeaderRow from "@/components/common/listing/listing-table-header-row";
import ListingTableShell from "@/components/common/listing/listing-table-shell";
import {
  listingTableActionsHeaderClass,
  listingTableBodyCellClass,
  listingTableEmphasisClass,
  listingTableHeaderCellClass,
} from "@/components/common/listing/listing-classes";
import {
  formatComputeColumn,
  formatCreatedCell,
  formatGpuColumn,
  formatGpuVramHint,
  formatInstancePrimary,
  formatInstanceSecondary,
  formatPrivateIpDisplay,
} from "./listing-format";

const headerCell = listingTableHeaderCellClass;
const cell = listingTableBodyCellClass;
const rowInteractive =
  "cursor-pointer transition-colors hover:bg-brand-50/50 dark:hover:bg-brand-500/5";

interface GpuInstancesTableProps {
  rows: GpuInstanceRecord[];
  page: number;
  pageSize: number;
  totalFiltered: number;
  sortKey: GpuListingSortKey;
  sortDir: "asc" | "desc";
  onSort: (key: GpuListingSortKey) => void;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

function IpCell({
  record,
  pendingLabel,
  noneLabel,
  copyLabel,
}: {
  record: GpuInstanceRecord;
  pendingLabel: string;
  noneLabel: string;
  copyLabel: string;
}) {
  const display = formatPrivateIpDisplay(record);
  const [copied, setCopied] = useState(false);

  if (display === "pending") {
    return <span className="text-gray-500">{pendingLabel}</span>;
  }
  if (display === "none") {
    return <span className="text-gray-500">{noneLabel}</span>;
  }

  const copy = async (event: React.MouseEvent) => {
    event.stopPropagation();
    try {
      await navigator.clipboard.writeText(display);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* ignore */
    }
  };

  return (
    <span className="group/ip inline-flex items-center gap-1 font-mono text-xs">
      {display}
      <button
        type="button"
        onClick={copy}
        className="rounded p-0.5 text-gray-400 opacity-0 transition group-hover/ip:opacity-100 focus:opacity-100"
        aria-label={copyLabel}
      >
        <CopyIcon className="size-3.5" />
      </button>
      {copied ? <span className="text-xs text-brand-cyan-600">{copyLabel}</span> : null}
    </span>
  );
}

export default function GpuInstancesTable({
  rows,
  page,
  pageSize,
  totalFiltered,
  sortKey,
  sortDir,
  onSort,
  onPageChange,
  onPageSizeChange,
}: GpuInstancesTableProps) {
  const t = useTranslations("gpuInstances.listing.table");
  const tStatus = useTranslations("gpuInstances.status");
  const tActions = useTranslations("gpuInstances.details.actions");
  const router = useRouter();
  const { refreshFromStorage, getInstance } = useGpuInstancesStore();
  const { submitResourceApproval, toast, clearToast, approverSummary } =
    useResourceApprovalFlow();

  const [confirm, setConfirm] = useState<{
    id: string;
    action: Exclude<InstanceRowAction, "view" | "connect" | "editName" | "provisioning" | "viewFailure">;
    record: GpuInstanceRecord;
  } | null>(null);
  const [approvalTarget, setApprovalTarget] = useState<{
    record: GpuInstanceRecord;
    action: "stop" | "delete";
  } | null>(null);
  const [deleteConfirmName, setDeleteConfirmName] = useState("");
  const [pending, setPending] = useState(false);
  const [editRecord, setEditRecord] = useState<GpuInstanceRecord | null>(null);

  const restartTargetRef = useRef("");
  const lifecycleId = confirm?.id || restartTargetRef.current;
  const { start, stop, restart } = useInstanceLifecycle(lifecycleId);
  const restartFlow = useServiceRestartFlow();
  const tProv = useTranslations("gpuInstances.provisioning");

  const handleRowAction = useCallback(
    (record: GpuInstanceRecord, action: InstanceRowAction) => {
      if (action === "view") {
        router.push(`/infrastructure/gpu-instances/${record.id}`);
        return;
      }
      if (action === "connect") {
        router.push(`/infrastructure/gpu-instances/${record.id}?tab=access`);
        return;
      }
      if (action === "provisioning" || action === "viewFailure") {
        router.push(`/infrastructure/gpu-instances/${record.id}/provisioning`);
        return;
      }
      if (action === "editName") {
        setEditRecord(record);
        return;
      }
      if (
        action === "start" ||
        action === "stop" ||
        action === "restart" ||
        action === "delete"
      ) {
        setConfirm({ id: record.id, action, record });
        setDeleteConfirmName("");
      }
    },
    [router],
  );

  const runConfirm = async () => {
    if (!confirm || pending) {
      return;
    }
    setPending(true);
    try {
      if (confirm.action === "delete") {
        if (deleteConfirmName.trim() !== confirm.record.form.instanceName) {
          return;
        }
        setApprovalTarget({ record: confirm.record, action: "delete" });
        setConfirm(null);
        setDeleteConfirmName("");
        return;
      }
      if (confirm.action === "start") {
        await start();
      } else if (confirm.action === "stop") {
        setApprovalTarget({ record: confirm.record, action: "stop" });
        setConfirm(null);
        return;
      } else if (confirm.action === "restart") {
        const record = confirm.record;
        setConfirm(null);
        restartTargetRef.current = record.id;
        try {
          await restartFlow.requestRestart({
            kind: "gpuInstance",
            resourceName: record.form.instanceName,
            resourceMeta: `${formatGpuConfig(record)} · ${formatRegion(record)}`,
            rows: [
              { label: tProv("instanceName"), value: record.form.instanceName },
              { label: tProv("gpu"), value: formatGpuConfig(record) },
              { label: tProv("region"), value: formatRegion(record) },
              {
                label: tProv("status"),
                value: (
                  <GpuInstanceStatusBadge status="running" label={tStatus("running")} />
                ),
              },
            ],
            run: restart,
          });
        } finally {
          restartTargetRef.current = "";
        }
        return;
      }
      setConfirm(null);
    } finally {
      setPending(false);
      setDeleteConfirmName("");
    }
  };

  const dialogCopy = (() => {
    if (!confirm) {
      return { title: "", body: "", ok: "" };
    }
    const gpu = formatGpuColumn(confirm.record);
    switch (confirm.action) {
      case "delete":
        return {
          title: t("deleteTitle"),
          body: t("deleteBodyExtended", { gpu }),
          ok: t("confirmDelete"),
        };
      case "stop":
        return {
          title: t("stopTitle"),
          body: t("stopBodyExtended", { gpu }),
          ok: t("confirmStop"),
        };
      case "start":
        return {
          title: t("startTitle"),
          body: t("startBody"),
          ok: t("confirmStart"),
        };
      case "restart":
        return {
          title: t("restartTitle"),
          body: t("restartBody"),
          ok: t("confirmRestart"),
        };
    }
  })();

  return (
    <>
      <ServiceRestartFlowDialogs flow={restartFlow} />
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
        <Table className="min-w-200">
          <ListingTableHeaderRow>
                <TableCell isHeader className={headerCell}>
                  <ListingSortHeader
                    label={t("instance")}
                    active={sortKey === "instance"}
                    direction={sortDir}
                    onClick={() => onSort("instance")}
                  />
                </TableCell>
                <TableCell isHeader className={headerCell}>
                  <ListingSortHeader
                    label={t("gpu")}
                    active={sortKey === "gpu"}
                    direction={sortDir}
                    onClick={() => onSort("gpu")}
                  />
                </TableCell>
                <TableCell isHeader className={headerCell}>
                  {t("compute")}
                </TableCell>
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
                  {t("privateIp")}
                </TableCell>
                <TableCell isHeader className={headerCell}>
                  <ListingSortHeader
                    label={t("created")}
                    active={sortKey === "created"}
                    direction={sortDir}
                    onClick={() => onSort("created")}
                  />
                </TableCell>
                <TableCell
                  isHeader
                  className={listingTableActionsHeaderClass}
                >
                  {t("actions")}
                </TableCell>
          </ListingTableHeaderRow>
          <TableBody>
            {rows.map((row) => {
                const created = formatCreatedCell(row);
                const vramHint = formatGpuVramHint(row);
                return (
                  <TableRow
                    key={row.id}
                    className={rowInteractive}
                    tabIndex={0}
                    role="link"
                    aria-label={t("viewRow", { name: formatInstancePrimary(row) })}
                    onClick={() =>
                      router.push(`/infrastructure/gpu-instances/${row.id}`)
                    }
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        router.push(`/infrastructure/gpu-instances/${row.id}`);
                      }
                    }}
                  >
                    <TableCell className={cell}>
                      <ListingStackedCell
                        primary={formatInstancePrimary(row)}
                        secondary={formatInstanceSecondary(row)}
                      />
                    </TableCell>
                    <TableCell className={cell}>
                      <ListingStackedCell primary={formatGpuColumn(row)} secondary={vramHint} />
                    </TableCell>
                    <TableCell className={cell}>{formatComputeColumn(row)}</TableCell>
                    <TableCell className={cell}>{formatRegion(row)}</TableCell>
                    <TableCell className={cell}>
                      <GpuInstanceStatusBadge
                        status={row.status}
                        label={tStatus(row.status)}
                      />
                    </TableCell>
                    <TableCell className={cell}>
                      <IpCell
                        record={row}
                        pendingLabel={t("ipPending")}
                        noneLabel={t("ipNone")}
                        copyLabel={t("ipCopied")}
                      />
                    </TableCell>
                    <TableCell className={cell}>
                      <ListingStackedCell
                        primary={created.primary}
                        secondary={created.secondary}
                        primaryClassName="font-normal text-gray-700 dark:text-gray-300"
                      />
                    </TableCell>
                    <TableCell className={cn(cell, "text-end")}>
                      <InstanceRowActions
                        status={row.status}
                        pendingApproval={Boolean(row.pendingApproval)}
                        onAction={(action) => handleRowAction(row, action)}
                      />
                    </TableCell>
                  </TableRow>
                );
            })}
          </TableBody>
        </Table>
      </ListingTableShell>

      <Dialog
        open={confirm != null}
        onOpenChange={(open) => {
          if (!open && !pending) {
            setConfirm(null);
            setDeleteConfirmName("");
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{dialogCopy.title}</DialogTitle>
            <DialogDescription>
              <span className="mb-1 block font-medium text-gray-800 dark:text-white/90">
                {confirm ? getInstanceDisplayName(confirm.record) : ""}
              </span>
              <span className="text-xs text-gray-500">{confirm?.record.form.instanceName}</span>
              <p className="mt-2">{dialogCopy.body}</p>
            </DialogDescription>
          </DialogHeader>
          {confirm?.action === "delete" ? (
            <Field className="mt-2">
              <FieldLabel>{tActions("deleteTypeName")}</FieldLabel>
              <Input
                value={deleteConfirmName}
                onChange={(e) => setDeleteConfirmName(e.target.value)}
                placeholder={confirm.record.form.instanceName}
                autoComplete="off"
              />
            </Field>
          ) : null}
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              className={gpuOutlineActionClass}
              disabled={pending}
              onClick={() => setConfirm(null)}
            >
              {t("cancel")}
            </Button>
            <ActionButtonWithLoader
              type="button"
              variant={confirm?.action === "delete" ? "destructive" : "default"}
              className={
                confirm?.action === "delete"
                  ? gpuButtonClassName({ variant: "destructive" })
                  : gpuPrimaryActionClass
              }
              pending={pending}
              pendingLabel={tActions("working")}
              disabled={
                confirm?.action === "delete" &&
                deleteConfirmName.trim() !== confirm?.record.form.instanceName
              }
              onClick={() => void runConfirm()}
            >
              {dialogCopy.ok}
            </ActionButtonWithLoader>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {editRecord ? (
        <EditDisplayNameDialog
          open={editRecord != null}
          onOpenChange={(open) => !open && setEditRecord(null)}
          record={getInstance(editRecord.id) ?? editRecord}
        />
      ) : null}

      <RequestApprovalSubmitDialog
        open={approvalTarget != null}
        onOpenChange={(open) => {
          if (!open) {
            setApprovalTarget(null);
          }
        }}
        resourceName={
          approvalTarget
            ? getInstanceDisplayName(approvalTarget.record)
            : ""
        }
        action={approvalTarget?.action ?? "stop"}
        resourceKind="gpu_instance"
        approverSummary={
          approvalTarget
            ? approverSummary(approvalTarget.record.form.projectId)
            : ""
        }
        onSubmit={(reason) => {
          if (!approvalTarget) {
            return;
          }
          const { record, action } = approvalTarget;
          submitResourceApproval(
            {
              resourceKind: "gpu_instance",
              resourceId: record.id,
              resourceName: record.form.instanceName,
              projectId: record.form.projectId,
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
