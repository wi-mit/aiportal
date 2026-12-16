"use client";

import SectionCard from "@/components/common/section-card";
import KeyValueRow from "@/components/common/key-value-row";
import { Link } from "@/i18n/navigation";
import {
  formatCpuMemory,
  formatGpuConfig,
  getComputeShape,
} from "../catalog/compute-shapes";
import { COMPUTE_PLATFORM_IMAGE } from "../catalog/resources";
import { getCompartmentLabel } from "../lib/compartments";
import type { ComputeInstanceRecord } from "../mock/types";
import ComputeStatusBadge from "../shared/compute-status-badge";
import { appBrandOutlineButtonClass } from "@/components/common/app-button-classes";
import { useTranslations } from "next-intl";
import type { ComputeLifecycleStatus } from "../mock/types";

interface ComputeProvisioningInstanceSummaryProps {
  instance: ComputeInstanceRecord;
  instanceId: string;
  status: ComputeLifecycleStatus;
  statusLabel: string;
  sticky?: boolean;
}

export default function ComputeProvisioningInstanceSummary({
  instance,
  instanceId,
  status,
  statusLabel,
  sticky = true,
}: ComputeProvisioningInstanceSummaryProps) {
  const t = useTranslations("compute.provisioning");
  const tCapacity = useTranslations("compute.capacityType");
  const shape = getComputeShape(instance.form.shapeId);

  return (
    <div className={sticky ? "lg:sticky lg:top-24 lg:self-start" : undefined}>
      <SectionCard title={t("summaryTitle")} compact>
        <div className="space-y-4">
          <div className="grid gap-3">
            <KeyValueRow label={t("instanceName")} value={instance.form.instanceName} />
            <KeyValueRow
              label={t("instanceId")}
              value={
                <span className="block max-w-full truncate font-mono text-xs" title={instance.id}>
                  {instance.id}
                </span>
              }
            />
            <KeyValueRow label={t("compartment")} value={getCompartmentLabel(instance.form.compartmentId)} />
            <KeyValueRow label={t("shape")} value={shape?.displayName ?? instance.form.shapeId} />
            {shape && shape.gpuQuantity > 0 ? (
              <KeyValueRow label={t("gpu")} value={formatGpuConfig(shape)} />
            ) : null}
            <KeyValueRow
              label={t("cpuMemory")}
              value={shape ? formatCpuMemory(shape) : "—"}
            />
            <KeyValueRow
              label={t("capacity")}
              value={tCapacity(instance.form.capacityType)}
            />
            <KeyValueRow label={t("image")} value={COMPUTE_PLATFORM_IMAGE.label} />
            <KeyValueRow
              label={t("bootVolume")}
              value={`${instance.bootVolume.sizeGb} GB`}
            />
            <KeyValueRow
              label={t("fileShares")}
              value={String(instance.nfsMounts.length)}
            />
            <KeyValueRow
              label={t("status")}
              value={<ComputeStatusBadge status={status} label={statusLabel} />}
            />
            <KeyValueRow
              label={t("privateIp")}
              value={
                status === "PROVISIONING" && !instance.network.privateIpv4
                  ? t("ipPending")
                  : instance.network.privateIpv4
              }
            />
          </div>
          <Link
            href={`/compute/instances/${instanceId}`}
            className={appBrandOutlineButtonClass}
          >
            {t("viewDetailsEarly")}
          </Link>
        </div>
      </SectionCard>
    </div>
  );
}