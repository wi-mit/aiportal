"use client";

import RequestApprovalSubmitDialog from "@/components/common/approval/request-approval-submit-dialog";
import { appPrimaryButtonClass } from "@/components/common/app-button-classes";
import ServiceRestartFlowDialogs from "@/components/common/lifecycle/service-restart-flow-dialogs";
import { useServiceRestartFlow } from "@/components/common/lifecycle/use-service-restart-flow";
import {
  listingTableActionsHeaderClass,
  listingTableBodyCellClass,
  listingTableHeaderCellClass,
  listingTablePrimaryColumnClass,
} from "@/components/common/listing/listing-classes";
import ListingStackedCell from "@/components/common/listing/listing-stacked-cell";
import ListingTableHeaderRow from "@/components/common/listing/listing-table-header-row";
import ListingTableShell from "@/components/common/listing/listing-table-shell";
import type { ListingTableShellPaginationProps } from "@/components/common/listing/listing-table-shell";
import { Button } from "@/components/ui/button";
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
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import { useResourceApprovalFlow } from "@/hooks/use-resource-approval-flow";
import { useRouter } from "@/i18n/navigation";
import ActionButtonWithLoader from "@/components/main/infrastructure/gpu-instances/shared/action-button-with-loader";
import InlineToast from "@/components/main/infrastructure/gpu-instances/shared/inline-toast";
import { cn } from "@/utils";
import { useFormatter, useTranslations } from "next-intl";
import { useCallback, useRef, useState } from "react";
import {
  formatCpuMemory,
  formatGpuConfig,
  getComputeShape,
} from "../catalog/compute-shapes";
import { useComputeStore } from "../hooks/use-compute-store";
import { getCompartmentLabel } from "../lib/compartments";
import type { ComputeInstanceRecord } from "../mock/types";
import ComputeStatusBadge, {
  computeStatusTranslationKey,
} from "../shared/compute-status-badge";
import ComputeInstanceRowActions, {
  type ComputeInstanceRowAction,
} from "./instance-row-actions";

const headerCell = listingTableHeaderCellClass;
const cell = listingTableBodyCellClass;
const rowInteractive =
  "cursor-pointer transition-colors hover:bg-brand-50/50 dark:hover:bg-brand-500/5";

const pairedDialogActionClass =
  "h-11 min-h-11 max-h-11 shrink-0 px-5 py-0 leading-none";

type ConfirmAction = Exclude<
  ComputeInstanceRowAction,
  | "view"
  | "viewConfiguration"
  | "maintenance"
  | "createConfiguration"
  | "provisioning"
  | "viewFailure"
>;

interface Props {
  rows: ComputeInstanceRecord[];
  pagination?: ListingTableShellPaginationProps;
  onCreateConfiguration: (row: ComputeInstanceRecord) => void;
}

export default function ComputeInstancesTable({
  rows,
  pagination,
  onCreateConfiguration,
}: Props) {
  const t = useTranslations("compute.listing.columns");
  const tTable = useTranslations("compute.listing.table");
  const tStatus = useTranslations("compute.status");
  const tDetails = useTranslations("compute.details.actions");
  const tProv = useTranslations("compute.provisioning");
  const format = useFormatter();
  const router = useRouter();
  const { startInstance, restartInstance, refreshFromStorage } = useComputeStore();
  const { submitResourceApproval, toast, clearToast, approverSummary } =
    useResourceApprovalFlow();

  const [confirm, setConfirm] = useState<{
    id: string;
    action: ConfirmAction;
    record: ComputeInstanceRecord;
  } | null>(null);
  const [approvalTarget, setApprovalTarget] = useState<{
    record: ComputeInstanceRecord;
    action: "stop" | "delete";
  } | null>(null);
  const [deleteConfirmName, setDeleteConfirmName] = useState("");
  const [pending, setPending] = useState(false);

  const restartTargetRef = useRef("");
  const restartFlow = useServiceRestartFlow();

  const handleRowAction = useCallback(
    (record: ComputeInstanceRecord, action: ComputeInstanceRowAction) => {
      if (action === "view") {
        router.push(`/compute/instances/${record.id}`);
        return;
      }
      if (action === "viewConfiguration" && record.sourceConfigurationId) {
        router.push(`/compute/configurations/${record.sourceConfigurationId}`);
        return;
      }
      if (action === "maintenance") {
        router.push(`/compute/maintenance/${record.id}`);
        return;
      }
      if (action === "createConfiguration") {
        onCreateConfiguration(record);
        return;
      }
      if (action === "provisioning" || action === "viewFailure") {
        router.push(`/compute/instances/${record.id}/provisioning`);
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
    [onCreateConfiguration, router],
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
        startInstance(confirm.id);
        setConfirm(null);
        return;
      }
      if (confirm.action === "stop") {
        setApprovalTarget({ record: confirm.record, action: "stop" });
        setConfirm(null);
        return;
      }
      if (confirm.action === "restart") {
        const record = confirm.record;
        const shape = getComputeShape(record.form.shapeId);
        setConfirm(null);
        restartTargetRef.current = record.id;
        try {
          await restartFlow.requestRestart({
            kind: "computeInstance",
            resourceName: record.form.instanceName,
            resourceMeta: shape
              ? `${formatGpuConfig(shape)} · ${formatCpuMemory(shape)}`
              : record.id,
            rows: [
              { label: tProv("instanceName"), value: record.form.instanceName },
              {
                label: tProv("shape"),
                value: shape?.displayName ?? record.form.shapeId,
              },
              {
                label: tProv("status"),
                value: (
                  <ComputeStatusBadge status="RUNNING" label={tStatus("running")} />
                ),
              },
            ],
            run: () => restartInstance(record.id),
          });
        } finally {
          restartTargetRef.current = "";
        }
      }
    } finally {
      setPending(false);
      setDeleteConfirmName("");
    }
  };

  const dialogCopy = (() => {
    if (!confirm) {
      return { title: "", body: "", ok: "" };
    }
    const shape = getComputeShape(confirm.record.form.shapeId);
    const gpu = shape ? formatGpuConfig(shape) : confirm.record.form.shapeId;
    switch (confirm.action) {
      case "delete":
        return {
          title: tTable("deleteTitle"),
          body: tTable("deleteBodyExtended", { gpu }),
          ok: tTable("confirmDelete"),
        };
      case "stop":
        return {
          title: tTable("stopTitle"),
          body: tTable("stopBodyExtended", { gpu }),
          ok: tTable("confirmStop"),
        };
      case "start":
        return {
          title: tTable("startTitle"),
          body: tTable("startBody"),
          ok: tTable("confirmStart"),
        };
      case "restart":
        return {
          title: tTable("restartTitle"),
          body: tTable("restartBody"),
          ok: tTable("confirmRestart"),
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

      <ListingTableShell pagination={pagination}>
        <Table className="min-w-200">
          <ListingTableHeaderRow>
            <TableCell isHeader className={cn(headerCell, listingTablePrimaryColumnClass)}>
              {t("name")}
            </TableCell>
            <TableCell isHeader className={headerCell}>
              {t("shape")}
            </TableCell>
            <TableCell isHeader className={headerCell}>
              {t("gpu")}
            </TableCell>
            <TableCell isHeader className={headerCell}>
              {t("cpuMemory")}
            </TableCell>
            <TableCell isHeader className={headerCell}>
              {t("compartment")}
            </TableCell>
            <TableCell isHeader className={headerCell}>
              {t("status")}
            </TableCell>
            <TableCell isHeader className={headerCell}>
              {t("privateIp")}
            </TableCell>
            <TableCell isHeader className={headerCell}>
              {t("created")}
            </TableCell>
            <TableCell isHeader className={listingTableActionsHeaderClass}>
              {t("actions")}
            </TableCell>
          </ListingTableHeaderRow>
          <TableBody>
            {rows.map((row) => {
              const shape = getComputeShape(row.form.shapeId);
              const statusKey = computeStatusTranslationKey(row.lifecycleStatus);
              return (
                <TableRow
                  key={row.id}
                  className={rowInteractive}
                  tabIndex={0}
                  role="link"
                  aria-label={tTable("viewRow", { name: row.form.instanceName })}
                  onClick={() => router.push(`/compute/instances/${row.id}`)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      router.push(`/compute/instances/${row.id}`);
                    }
                  }}
                >
                  <TableCell className={cell}>
                    <ListingStackedCell
                      primary={row.form.instanceName}
                      secondary={row.id}
                    />
                  </TableCell>
                  <TableCell className={cn(cell, "whitespace-nowrap")}>
                    {shape?.displayName ?? row.form.shapeId}
                  </TableCell>
                  <TableCell className={cn(cell, "whitespace-nowrap")}>
                    {shape ? formatGpuConfig(shape) : "—"}
                  </TableCell>
                  <TableCell className={cell}>
                    {shape ? formatCpuMemory(shape) : "—"}
                  </TableCell>
                  <TableCell className={cell}>
                    {getCompartmentLabel(row.form.compartmentId)}
                  </TableCell>
                  <TableCell className={cell}>
                    <ComputeStatusBadge
                      status={row.lifecycleStatus}
                      label={tStatus(statusKey)}
                    />
                  </TableCell>
                  <TableCell className={cn(cell, "font-mono text-sm whitespace-nowrap")}>
                    {row.network.privateIpv4}
                  </TableCell>
                  <TableCell className={cn(cell, "text-muted-foreground-sm whitespace-nowrap")}>
                    {format.dateTime(new Date(row.createdAt), {
                      dateStyle: "short",
                      timeStyle: "short",
                    })}
                  </TableCell>
                  <TableCell className={cell}>
                    <ComputeInstanceRowActions
                      status={row.lifecycleStatus}
                      pendingApproval={Boolean(row.pendingApproval)}
                      showViewConfiguration={Boolean(row.sourceConfigurationId)}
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
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{dialogCopy.title}</DialogTitle>
            <DialogDescription>
              <span className="mb-1 block font-medium text-gray-800 dark:text-white/90">
                {confirm?.record.form.instanceName}
              </span>
              <span className="text-xs text-gray-500">{confirm?.record.id}</span>
              <p className="mt-2">{dialogCopy.body}</p>
            </DialogDescription>
          </DialogHeader>
          {confirm?.action === "delete" ? (
            <Field className="mt-2">
              <FieldLabel>{tDetails("deleteTypeName")}</FieldLabel>
              <Input
                value={deleteConfirmName}
                onChange={(e) => setDeleteConfirmName(e.target.value)}
                placeholder={confirm.record.form.instanceName}
                autoComplete="off"
              />
            </Field>
          ) : null}
          <DialogFooter className="flex-row items-center justify-end gap-2">
            <Button
              type="button"
              variant="brandOutline"
              className={pairedDialogActionClass}
              disabled={pending}
              onClick={() => setConfirm(null)}
            >
              {tTable("cancel")}
            </Button>
            <ActionButtonWithLoader
              type="button"
              variant={confirm?.action === "delete" ? "destructive" : "brand"}
              className={cn(
                confirm?.action === "delete" ? "" : appPrimaryButtonClass,
                pairedDialogActionClass,
              )}
              pending={pending}
              pendingLabel={tDetails("working")}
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

      <RequestApprovalSubmitDialog
        open={approvalTarget != null}
        onOpenChange={(open) => {
          if (!open) {
            setApprovalTarget(null);
          }
        }}
        resourceName={approvalTarget?.record.form.instanceName ?? ""}
        action={approvalTarget?.action ?? "stop"}
        resourceKind="compute_instance"
        approverSummary={
          approvalTarget
            ? approverSummary(approvalTarget.record.form.compartmentId)
            : ""
        }
        onSubmit={(reason) => {
          if (!approvalTarget) {
            return;
          }
          const { record, action } = approvalTarget;
          submitResourceApproval(
            {
              resourceKind: "compute_instance",
              resourceId: record.id,
              resourceName: record.form.instanceName,
              projectId: record.form.compartmentId,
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