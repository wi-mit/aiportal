"use client";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import ActionButtonWithLoader from "../shared/action-button-with-loader";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Link } from "@/i18n/navigation";
import {
  CloudShellIcon,
  CopyIcon,
  DocIcon,
  HorizontalDotsIcon,
  PencilIcon,
  PlayIcon,
  RegenerateIcon,
  StopIcon,
  TrashBinIcon,
} from "@/icons";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import ServiceRestartFlowDialogs from "@/components/common/lifecycle/service-restart-flow-dialogs";
import { useServiceRestartFlow } from "@/components/common/lifecycle/use-service-restart-flow";
import PendingApprovalBanner from "@/components/common/approval/pending-approval-banner";
import RequestApprovalSubmitDialog from "@/components/common/approval/request-approval-submit-dialog";
import InlineToast from "../shared/inline-toast";
import { useResourceApprovalFlow } from "@/hooks/use-resource-approval-flow";
import { useGpuInstancesStore } from "../hooks/use-gpu-instances-store";
import { useInstanceLifecycle } from "../hooks/use-instance-lifecycle";
import { formatGpuConfig, formatRegion } from "../lib/format-instance";
import type { GpuInstanceRecord, InstanceLifecycleStatus } from "../mock/types";
import GpuInstanceStatusBadge from "../shared/gpu-instance-status-badge";
import {
  gpuButtonClassName,
  gpuCompactBrandOutlineActionClass,
  gpuCompactPrimaryActionClass,
  gpuOutlineActionClass,
  gpuPrimaryActionClass,
} from "../shared/gpu-button-classes";

type ConfirmKind = "stop" | "restart" | "delete" | "start";

interface InstanceActionToolbarProps {
  record: GpuInstanceRecord;
  onConnect: () => void;
  onCopyId: () => void;
  onViewConfig: () => void;
  onEditDisplayName: () => void;
  onDeleted: () => void;
}

function isTransitional(status: InstanceLifecycleStatus) {
  return (
    status === "starting" ||
    status === "stopping" ||
    status === "restarting" ||
    status === "deleting" ||
    status === "provisioning"
  );
}

export default function InstanceActionToolbar({
  record,
  onConnect,
  onCopyId,
  onViewConfig,
  onEditDisplayName,
  onDeleted,
}: InstanceActionToolbarProps) {
  const t = useTranslations("gpuInstances.details.actions");
  const tActions = useTranslations("gpuInstances.actions");
  const tStatus = useTranslations("gpuInstances.status");
  const tProv = useTranslations("gpuInstances.provisioning");
  const { refreshFromStorage } = useGpuInstancesStore();
  const { start, stop, restart } = useInstanceLifecycle(record.id);
  const restartFlow = useServiceRestartFlow();
  const { submitResourceApproval, toast, clearToast, approverSummary } =
    useResourceApprovalFlow();

  const [confirm, setConfirm] = useState<ConfirmKind | null>(null);
  const [approvalAction, setApprovalAction] = useState<"stop" | "delete" | null>(null);
  const [deleteConfirmName, setDeleteConfirmName] = useState("");
  const [pending, setPending] = useState(false);

  const status = record.status;
  const busy = record.lifecycleBusy || isTransitional(status);
  const isRunning = status === "running";
  const isStopped = status === "stopped";
  const isProvisioning = status === "provisioning";
  const isFailed = status === "failed";

  const canConnect = !isProvisioning && !busy;
  const awaitingApproval = Boolean(record.pendingApproval);
  const canStop = isRunning && !busy && !awaitingApproval;
  const canStart = isStopped && !busy;
  const canRestart = isRunning && !busy && !restartFlow.busy;

  const runConfirm = async () => {
    if (!confirm || pending) {
      return;
    }
    setPending(true);
    try {
      if (confirm === "stop") {
        setConfirm(null);
        setApprovalAction("stop");
        return;
      }
      if (confirm === "delete") {
        if (deleteConfirmName.trim() !== record.form.instanceName) {
          return;
        }
        setConfirm(null);
        setDeleteConfirmName("");
        setApprovalAction("delete");
        return;
      }
      if (confirm === "start") {
        await start();
      } else if (confirm === "restart") {
        setConfirm(null);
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
              value: <GpuInstanceStatusBadge status="running" label={tStatus("running")} />,
            },
          ],
          run: restart,
        });
        setDeleteConfirmName("");
        return;
      }
      setConfirm(null);
      setDeleteConfirmName("");
    } finally {
      setPending(false);
    }
  };

  const dialog = useMemo(() => {
    if (!confirm) {
      return null;
    }
    const map = {
      stop: { title: t("stopTitle"), body: t("stopBody"), ok: t("confirmStop") },
      start: { title: t("startTitle"), body: t("startBody"), ok: t("confirmStart") },
      restart: { title: t("restartTitle"), body: t("restartBody"), ok: t("confirmRestart") },
      delete: { title: t("deleteTitle"), body: t("deleteBody"), ok: t("confirmDelete") },
    } as const;
    return map[confirm];
  }, [confirm, t]);

  return (
    <>
      <ServiceRestartFlowDialogs flow={restartFlow} />
      <InlineToast
        open={toast != null}
        title={toast?.title ?? ""}
        description={toast?.description}
        onDismiss={clearToast}
      />
      {record.pendingApproval ? (
        <PendingApprovalBanner
          action={record.pendingApproval.action}
          className="mb-3"
          inboxHref="/infrastructure/gpu-instances/approval-requests"
        />
      ) : null}
      <div className="flex flex-wrap items-center gap-2 rounded-md border border-gray-200 bg-white px-4 py-3 dark:border-gray-800 dark:bg-white/3">
        {busy ? (
          <div
            className="flex w-full items-center gap-2 rounded-md border border-brand-200 bg-brand-50 px-3 py-2 text-sm font-medium text-brand-700 dark:border-brand-500/30 dark:bg-brand-500/10 dark:text-brand-200 sm:w-auto sm:border-0 sm:bg-transparent sm:px-0 sm:py-0"
            role="status"
            aria-live="polite"
          >
            <Spinner className="size-4 shrink-0 text-brand-600 dark:text-brand-300" />
            <span>{tStatus(status)}</span>
          </div>
        ) : null}
        <Button
          type="button"
          variant="brand"
          size="sm"
          className={gpuCompactPrimaryActionClass}
          onClick={onConnect}
          disabled={!canConnect}
        >
          <CloudShellIcon className="size-4" />
          {tActions("connect")}
        </Button>

        {canStart ? (
          <Button
            type="button"
            variant="brand"
            className={gpuCompactPrimaryActionClass}
            disabled={busy}
            onClick={() => setConfirm("start")}
          >
            <PlayIcon className="size-4" />
            {tActions("start")}
          </Button>
        ) : (
          <Button
            type="button"
            variant="brandOutline"
            className={gpuCompactBrandOutlineActionClass}
            disabled={!canStop}
            onClick={() => setConfirm("stop")}
          >
            <StopIcon className="size-4" />
            {tActions("stop")}
          </Button>
        )}

        <Button
          type="button"
          variant="brandOutline"
          className={gpuCompactBrandOutlineActionClass}
          disabled={!canRestart}
          onClick={() => setConfirm("restart")}
        >
          <RegenerateIcon className="size-4" />
          {tActions("restart")}
        </Button>

        {isProvisioning ? (
          <Link
            href={`/infrastructure/gpu-instances/${record.id}/provisioning`}
            className={gpuCompactBrandOutlineActionClass}
          >
            {t("viewProvisioning")}
          </Link>
        ) : null}

        {isFailed ? (
          <Link
            href={`/infrastructure/gpu-instances/${record.id}/provisioning`}
            className={gpuCompactBrandOutlineActionClass}
          >
            {t("viewFailure")}
          </Link>
        ) : null}

        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                type="button"
                variant="brandOutline"
                size="sm"
                className={cn(
                  gpuCompactBrandOutlineActionClass,
                  "gap-1.5",
                  busy ? "" : "ms-auto",
                )}
                disabled={status === "deleting"}
                aria-label={t("more")}
              >
                <HorizontalDotsIcon className="size-4" />
                {t("more")}
              </Button>
            }
          />
          <DropdownMenuContent align="end" className="min-w-48">
            <DropdownMenuItem onClick={onEditDisplayName}>
              <PencilIcon className="size-4" />
              {t("editDisplayName")}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onCopyId}>
              <CopyIcon className="size-4" />
              {t("copyInstanceId")}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onViewConfig}>
              <DocIcon className="size-4" />
              {t("viewConfiguration")}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              variant="destructive"
              onClick={() => setConfirm("delete")}
              disabled={busy || awaitingApproval}
            >
              <TrashBinIcon className="size-4" />
              {tActions("delete")}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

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
            <DialogTitle>{dialog?.title}</DialogTitle>
            <DialogDescription>
              <span className="mb-2 block font-medium text-gray-800 dark:text-white/90">
                {record.form.instanceName}
              </span>
              {dialog?.body}
            </DialogDescription>
          </DialogHeader>
          {confirm === "delete" ? (
            <Field className="mt-2">
              <FieldLabel>{t("deleteTypeName")}</FieldLabel>
              <Input
                value={deleteConfirmName}
                onChange={(e) => setDeleteConfirmName(e.target.value)}
                placeholder={record.form.instanceName}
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
              onClick={() => {
                setConfirm(null);
                setDeleteConfirmName("");
              }}
            >
              {t("cancel")}
            </Button>
            <ActionButtonWithLoader
              type="button"
              variant={confirm === "delete" ? "destructive" : "brand"}
              className={
                confirm === "delete"
                  ? gpuButtonClassName({ variant: "destructive" })
                  : gpuPrimaryActionClass
              }
              pending={pending}
              pendingLabel={t("working")}
              disabled={
                confirm === "delete" && deleteConfirmName.trim() !== record.form.instanceName
              }
              onClick={() => void runConfirm()}
            >
              {dialog?.ok}
            </ActionButtonWithLoader>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <RequestApprovalSubmitDialog
        open={approvalAction != null}
        onOpenChange={(open) => {
          if (!open) {
            setApprovalAction(null);
          }
        }}
        resourceName={record.form.instanceName}
        action={approvalAction ?? "stop"}
        resourceKind="gpu_instance"
        approverSummary={approverSummary(record.form.projectId)}
        onSubmit={(reason) => {
          if (!approvalAction) {
            return;
          }
          submitResourceApproval(
            {
              resourceKind: "gpu_instance",
              resourceId: record.id,
              resourceName: record.form.instanceName,
              projectId: record.form.projectId,
              action: approvalAction,
              reason,
            },
            () => {
              refreshFromStorage();
              setApprovalAction(null);
            },
          );
        }}
      />
    </>
  );
}