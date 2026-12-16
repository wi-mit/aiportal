"use client";

import { Button } from "@/components/ui/button";
import {
  gpuButtonClassName,
  gpuCompactOutlineActionClass,
  gpuCompactPrimaryActionClass,
  gpuOutlineActionClass,
  gpuPrimaryActionClass,
} from "./gpu-button-classes";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  CloudShellIcon,
  PlayIcon,
  RegenerateIcon,
  StopIcon,
  TrashBinIcon,
} from "@/icons";
import { cn } from "@/utils";
import ServiceRestartFlowDialogs from "@/components/common/lifecycle/service-restart-flow-dialogs";
import { useServiceRestartFlow } from "@/components/common/lifecycle/use-service-restart-flow";
import { useTranslations } from "next-intl";
import { useState } from "react";
import GpuInstanceStatusBadge from "./gpu-instance-status-badge";
import type { InstanceLifecycleStatus } from "../mock/types";

type ConfirmAction = "start" | "stop" | "restart" | "delete";

interface GpuInstanceActionsProps {
  status: InstanceLifecycleStatus;
  instanceName?: string;
  onStart: () => void;
  onStop: () => void;
  onRestart: () => void;
  onDelete: () => void;
  onConnect?: () => void;
}

export default function GpuInstanceActions({
  status,
  instanceName,
  onStart,
  onStop,
  onRestart,
  onDelete,
  onConnect,
}: GpuInstanceActionsProps) {
  const t = useTranslations("gpuInstances.actions");
  const tTable = useTranslations("gpuInstances.listing.table");
  const tProv = useTranslations("gpuInstances.provisioning");
  const tStatus = useTranslations("gpuInstances.status");
  const [confirm, setConfirm] = useState<ConfirmAction | null>(null);
  const restartFlow = useServiceRestartFlow();

  const isProvisioning = status === "provisioning";
  const isRunning = status === "running";

  const runConfirm = () => {
    if (confirm === "start") {
      onStart();
      setConfirm(null);
      return;
    }
    if (confirm === "stop") {
      onStop();
      setConfirm(null);
      return;
    }
    if (confirm === "restart") {
      setConfirm(null);
      void restartFlow.requestRestart({
        kind: "gpuInstance",
        resourceName: instanceName ?? tProv("instanceName"),
        resourceMeta: instanceName,
        rows: [
          {
            label: tProv("instanceName"),
            value: instanceName ?? "—",
          },
          {
            label: tProv("status"),
            value: (
              <GpuInstanceStatusBadge status="running" label={tStatus("running")} />
            ),
          },
        ],
        run: onRestart,
      });
      return;
    }
    if (confirm === "delete") {
      onDelete();
      setConfirm(null);
    }
  };

  const dialogCopy = (() => {
    if (!confirm) {
      return { title: "", body: "", confirmLabel: tTable("confirm"), destructive: false };
    }
    switch (confirm) {
      case "delete":
        return {
          title: t("confirmDeleteTitle"),
          body: t("confirmDeleteBody"),
          confirmLabel: tTable("confirmDelete"),
          destructive: true,
        };
      case "stop":
        return {
          title: tTable("stopTitle"),
          body: tTable("stopBody"),
          confirmLabel: tTable("confirmStop"),
          destructive: false,
        };
      case "start":
        return {
          title: tTable("startTitle"),
          body: tTable("startBody"),
          confirmLabel: tTable("confirmStart"),
          destructive: false,
        };
      case "restart":
        return {
          title: tTable("restartTitle"),
          body: tTable("restartBody"),
          confirmLabel: tTable("confirmRestart"),
          destructive: false,
        };
    }
  })();

  return (
    <>
      <ServiceRestartFlowDialogs flow={restartFlow} />
      <div className="flex flex-wrap items-center gap-2 rounded-md border border-gray-200 bg-white px-4 py-3 dark:border-gray-800 dark:bg-white/3">
        <Button
          type="button"
          variant="outline"
          size="sm"
          className={gpuCompactOutlineActionClass}
          onClick={onConnect}
          disabled={isProvisioning}
        >
          <CloudShellIcon className="size-4" />
          {t("connect")}
        </Button>

        {!isRunning ? (
          <Button
            type="button"
            className={gpuCompactPrimaryActionClass}
            disabled={isProvisioning}
            onClick={() => setConfirm("start")}
          >
            <PlayIcon className="size-4" />
            {t("start")}
          </Button>
        ) : (
          <Button
            type="button"
            variant="outline"
            className={gpuCompactOutlineActionClass}
            onClick={() => setConfirm("stop")}
          >
            <StopIcon className="size-4" />
            {t("stop")}
          </Button>
        )}

        <Button
          type="button"
          variant="outline"
          className={gpuCompactOutlineActionClass}
          disabled={isProvisioning || restartFlow.busy}
          onClick={() => setConfirm("restart")}
        >
          <RegenerateIcon className="size-4" />
          {t("restart")}
        </Button>

        <Button
          type="button"
          variant="destructive"
          size="sm"
          className={cn(gpuButtonClassName({ variant: "destructive", size: "sm" }), "ms-auto")}
          onClick={() => setConfirm("delete")}
        >
          <TrashBinIcon className="size-4" />
          {t("delete")}
        </Button>
      </div>

      <Dialog open={confirm != null} onOpenChange={() => setConfirm(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{dialogCopy.title}</DialogTitle>
            <DialogDescription>
              {instanceName ? (
                <span className="mb-2 block font-medium text-gray-800 dark:text-white/90">
                  {instanceName}
                </span>
              ) : null}
              {dialogCopy.body}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              className={gpuOutlineActionClass}
              onClick={() => setConfirm(null)}
            >
              {tTable("cancel")}
            </Button>
            <Button
              type="button"
              variant={dialogCopy.destructive ? "destructive" : "default"}
              className={
                dialogCopy.destructive
                  ? gpuButtonClassName({ variant: "destructive" })
                  : gpuPrimaryActionClass
              }
              onClick={runConfirm}
            >
              {dialogCopy.confirmLabel}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
