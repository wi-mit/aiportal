"use client";

import {
  appBrandOutlineButtonClass,
  appPrimaryButtonClass,
} from "@/components/common/app-button-classes";
import { Link } from "@/i18n/navigation";
import { EyeIcon, ListIcon } from "@/icons";
import {
  formatGpuConfig,
  getComputeShape,
} from "../catalog/compute-shapes";
import type { ComputeInstanceRecord } from "../mock/types";
import ComputeStatusBadge from "../shared/compute-status-badge";
import type { ComputeLifecycleStatus } from "../mock/types";
import ProvisioningSuccessDialog from "@/components/common/provisioning/provisioning-success-dialog";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";

interface ComputeProvisioningSuccessDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  instance: ComputeInstanceRecord;
  instanceId: string;
  status: ComputeLifecycleStatus;
  statusLabel: string;
}

export default function ComputeProvisioningSuccessDialog({
  open,
  onOpenChange,
  instance,
  instanceId,
  status,
  statusLabel,
}: ComputeProvisioningSuccessDialogProps) {
  const t = useTranslations("compute.provisioning");
  const shape = getComputeShape(instance.form.shapeId);

  return (
    <ProvisioningSuccessDialog
      open={open}
      onOpenChange={onOpenChange}
      title={t("successDialogTitle")}
      description={t("successDialogBody")}
      rows={[
        { label: t("instanceName"), value: instance.form.instanceName },
        {
          label: t("gpu"),
          value: shape ? formatGpuConfig(shape) : instance.form.shapeId,
        },
        {
          label: t("status"),
          value: <ComputeStatusBadge status={status} label={statusLabel} />,
        },
        ...(instance.network.privateIpv4
          ? [
              {
                label: t("privateIp"),
                value: (
                  <span className="font-mono text-xs">{instance.network.privateIpv4}</span>
                ),
              },
            ]
          : []),
      ]}
      footer={
        <>
          <Link
            href={`/compute/instances/${instanceId}`}
            className={cn(appPrimaryButtonClass, "w-full justify-center sm:w-auto")}
            onClick={() => onOpenChange(false)}
          >
            <EyeIcon className="size-4" />
            {t("viewInstance")}
          </Link>
          <Link
            href="/compute/instances"
            className={cn(appBrandOutlineButtonClass, "w-full justify-center sm:w-auto")}
            onClick={() => onOpenChange(false)}
          >
            <ListIcon className="size-4" />
            {t("backToList")}
          </Link>
        </>
      }
    />
  );
}