"use client";

import PendingApprovalBanner from "@/components/common/approval/pending-approval-banner";
import RequestApprovalSubmitDialog from "@/components/common/approval/request-approval-submit-dialog";
import ServiceRestartFlowDialogs from "@/components/common/lifecycle/service-restart-flow-dialogs";
import { useServiceRestartFlow } from "@/components/common/lifecycle/use-service-restart-flow";
import {
  appCompactBrandOutlineButtonClass,
  appCompactPrimaryButtonClass,
} from "@/components/common/app-button-classes";
import { Button } from "@/components/ui/button";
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
  DropdownMenuTrigger,
} from "@/components/ui/dropdown";
import { useResourceApprovalFlow } from "@/hooks/use-resource-approval-flow";
import { Link, useRouter } from "@/i18n/navigation";
import InlineToast from "@/components/main/infrastructure/gpu-instances/shared/inline-toast";
import {
  CopyIcon,
  HorizontalDotsIcon,
  PlayIcon,
  RegenerateIcon,
  StopIcon,
} from "@/icons";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import { useState } from "react";
import {
  formatCpuMemory,
  formatGpuConfig,
  getComputeShape,
} from "../catalog/compute-shapes";
import { useComputeStore } from "../hooks/use-compute-store";
import type { ComputeInstanceRecord } from "../mock/types";
import ComputeStatusBadge from "../shared/compute-status-badge";

interface ComputeInstanceActionToolbarProps {
  record: ComputeInstanceRecord;
  onCopyId: () => void;
  onRefresh: () => void;
  refreshing?: boolean;
}

export default function ComputeInstanceActionToolbar({
  record,
  onCopyId,
  onRefresh,
  refreshing = false,
}: ComputeInstanceActionToolbarProps) {
  const t = useTranslations("compute.details.actions");
  const tStatus = useTranslations("compute.status");
  const tProv = useTranslations("compute.provisioning");
  const { startInstance, restartInstance, refreshFromStorage } = useComputeStore();
  const router = useRouter();
  const restartFlow = useServiceRestartFlow();
  const { submitResourceApproval, toast, clearToast, approverSummary } =
    useResourceApprovalFlow();

  const [stopConfirmOpen, setStopConfirmOpen] = useState(false);
  const [startOpen, setStartOpen] = useState(false);
  const [restartConfirmOpen, setRestartConfirmOpen] = useState(false);
  const [approvalAction, setApprovalAction] = useState<"stop" | null>(null);

  const status = record.lifecycleStatus;
  const isRunning = status === "RUNNING";
  const isStopped = status === "STOPPED";
  const isProvisioning = status === "PROVISIONING";
  const isFailed = status === "FAILED";
  const busy =
    status === "STARTING" ||
    status === "STOPPING" ||
    status === "RESTARTING" ||
    status === "DELETING" ||
    refreshing;
  const awaitingApproval = Boolean(record.pendingApproval);
  const canStop = isRunning && !busy && !awaitingApproval;
  const canStart = isStopped && !busy;
  const canRestart = isRunning && !busy && !restartFlow.busy && !awaitingApproval;

  const shape = getComputeShape(record.form.shapeId);

  const runRestart = () => {
    restartFlow.requestRestart({
      kind: "computeInstance",
      resourceName: record.form.instanceName,
      resourceMeta: shape ? `${formatGpuConfig(shape)} · ${formatCpuMemory(shape)}` : record.id,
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
  };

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
          inboxHref="/configuration/approval-requests"
        />
      ) : null}

      <div className="flex flex-wrap items-center gap-2 rounded-md border border-gray-200 bg-white px-4 py-3 dark:border-gray-800 dark:bg-white/3">
        {isStopped ? (
          <Button
            type="button"
            variant="brand"
            size="sm"
            className={appCompactPrimaryButtonClass}
            disabled={!canStart}
            onClick={() => setStartOpen(true)}
          >
            <PlayIcon className="size-4" />
            {t("start")}
          </Button>
        ) : (
          <Button
            type="button"
            variant="brandOutline"
            size="sm"
            className={appCompactBrandOutlineButtonClass}
            disabled={!canStop}
            onClick={() => setStopConfirmOpen(true)}
          >
            <StopIcon className="size-4" />
            {t("stop")}
          </Button>
        )}

        <Button
          type="button"
          variant="brandOutline"
          size="sm"
          className={appCompactBrandOutlineButtonClass}
          disabled={!canRestart}
          onClick={() => setRestartConfirmOpen(true)}
        >
          <RegenerateIcon className="size-4" />
          {t("restart")}
        </Button>

        <Button
          type="button"
          variant="brandOutline"
          size="sm"
          className={appCompactBrandOutlineButtonClass}
          disabled={busy}
          onClick={onRefresh}
        >
          <RegenerateIcon className={cn("size-4", refreshing && "motion-safe:animate-spin")} />
          {t("refresh")}
        </Button>

        {isProvisioning ? (
          <Link
            href={`/compute/instances/${record.id}/provisioning`}
            className={appCompactBrandOutlineButtonClass}
          >
            {t("viewProvisioning")}
          </Link>
        ) : null}

        {isFailed ? (
          <Link
            href={`/compute/instances/${record.id}/provisioning`}
            className={appCompactBrandOutlineButtonClass}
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
                className={cn(appCompactBrandOutlineButtonClass, "ms-auto gap-1.5")}
                aria-label={t("more")}
              >
                <HorizontalDotsIcon className="size-4" />
                {t("more")}
              </Button>
            }
          />
          <DropdownMenuContent align="end" className="min-w-48">
            <DropdownMenuItem onClick={onCopyId}>
              <CopyIcon className="size-4" />
              {t("copyInstanceId")}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => router.push("/compute/instances")}>
              {t("backToList")}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <Dialog open={stopConfirmOpen} onOpenChange={setStopConfirmOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t("stopTitle")}</DialogTitle>
            <DialogDescription>{t("stopApprovalBody")}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setStopConfirmOpen(false)}>
              {t("cancel")}
            </Button>
            <Button
              variant="brand"
              onClick={() => {
                setStopConfirmOpen(false);
                setApprovalAction("stop");
              }}
            >
              {t("submitStopApproval")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={restartConfirmOpen} onOpenChange={setRestartConfirmOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t("restartTitle")}</DialogTitle>
            <DialogDescription>{t("restartBody")}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRestartConfirmOpen(false)}>
              {t("cancel")}
            </Button>
            <Button
              variant="brand"
              onClick={() => {
                setRestartConfirmOpen(false);
                runRestart();
              }}
            >
              {t("confirmRestart")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={startOpen} onOpenChange={setStartOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t("startTitle")}</DialogTitle>
            <DialogDescription>{t("startBody")}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setStartOpen(false)}>
              {t("cancel")}
            </Button>
            <Button
              variant="brand"
              onClick={() => {
                startInstance(record.id);
                setStartOpen(false);
              }}
            >
              {t("confirmStart")}
            </Button>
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
        action="stop"
        resourceKind="compute_instance"
        approverSummary={approverSummary(record.form.compartmentId)}
        onSubmit={(reason) => {
          submitResourceApproval(
            {
              resourceKind: "compute_instance",
              resourceId: record.id,
              resourceName: record.form.instanceName,
              projectId: record.form.compartmentId,
              action: "stop",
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