"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Link } from "@/i18n/navigation";
import { CheckCircleIcon, CloudShellIcon, EyeIcon, ListIcon } from "@/icons";
import { formatGpuConfig, formatRegion } from "../lib/format-instance";
import { resolvePrivateIpDisplay } from "../lib/instance-access";
import type { GpuInstanceRecord } from "../mock/types";
import GpuInstanceStatusBadge from "../shared/gpu-instance-status-badge";
import { gpuOutlineActionClass, gpuPrimaryActionClass } from "../shared/gpu-button-classes";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";

interface ProvisioningSuccessDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  instance: GpuInstanceRecord;
  instanceId: string;
  statusLabel: string;
  showConnect: boolean;
}

export default function ProvisioningSuccessDialog({
  open,
  onOpenChange,
  instance,
  instanceId,
  statusLabel,
  showConnect,
}: ProvisioningSuccessDialogProps) {
  const t = useTranslations("gpuInstances.provisioning");
  const privateIp = resolvePrivateIpDisplay(instance);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md" showCloseButton>
        <DialogHeader className="items-center text-center sm:items-center sm:text-center">
          <CheckCircleIcon
            className="mx-auto size-12 text-brand-cyan-600 motion-safe:animate-in motion-safe:fade-in motion-safe:zoom-in-95 motion-safe:duration-300 dark:text-brand-cyan-400 motion-reduce:animate-none"
            aria-hidden
          />
          <DialogTitle className="text-lg">{t("successDialogTitle")}</DialogTitle>
          <DialogDescription className="text-muted-foreground-sm">
            {t("successDialogBody")}
          </DialogDescription>
        </DialogHeader>

        <dl className="space-y-3 rounded-md border border-gray-200 bg-gray-50/80 p-4 text-sm dark:border-gray-800 dark:bg-white/3">
          <div className="flex justify-between gap-3">
            <dt className="text-muted-foreground-sm">{t("instanceName")}</dt>
            <dd className="font-medium text-brand-emphasis">{instance.form.instanceName}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-muted-foreground-sm">{t("gpu")}</dt>
            <dd className="font-medium text-brand-emphasis">{formatGpuConfig(instance)}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-muted-foreground-sm">{t("region")}</dt>
            <dd className="font-medium text-brand-emphasis">{formatRegion(instance)}</dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted-foreground-sm">{t("status")}</dt>
            <dd>
              <GpuInstanceStatusBadge status={instance.status} label={statusLabel} />
            </dd>
          </div>
          {privateIp !== "pending" ? (
            <div className="flex justify-between gap-3">
              <dt className="text-muted-foreground-sm">{t("ip")}</dt>
              <dd className="font-mono text-xs font-medium">{privateIp}</dd>
            </div>
          ) : null}
        </dl>

        <DialogFooter className="border-t border-gray-200 bg-transparent pt-4 dark:border-gray-800">
          <div className="flex w-full flex-col gap-2 sm:flex-row sm:flex-wrap sm:justify-center">
            <Link
              href={`/infrastructure/gpu-instances/${instanceId}`}
              className={cn(gpuPrimaryActionClass, "w-full justify-center sm:w-auto")}
              onClick={() => onOpenChange(false)}
            >
              <EyeIcon className="size-4" />
              {t("viewInstance")}
            </Link>
            {showConnect ? (
              <Link
                href={`/infrastructure/gpu-instances/${instanceId}?tab=access`}
                className={cn(gpuOutlineActionClass, "w-full justify-center sm:w-auto")}
                onClick={() => onOpenChange(false)}
              >
                <CloudShellIcon className="size-4" />
                {t("connectInstance")}
              </Link>
            ) : null}
            <Link
              href="/infrastructure/gpu-instances"
              className={cn(gpuOutlineActionClass, "w-full justify-center sm:w-auto")}
              onClick={() => onOpenChange(false)}
            >
              <ListIcon className="size-4" />
              {t("backToList")}
            </Link>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}