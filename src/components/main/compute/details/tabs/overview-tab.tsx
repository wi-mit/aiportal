"use client";

import SectionCard from "@/components/common/section-card";
import LoadPercentBar from "@/components/common/load-percent-bar";
import { appCompactBrandOutlineButtonClass } from "@/components/common/app-button-classes";
import { Button } from "@/components/ui/button";
import {
  ChipIcon,
  ComputeCpuIcon,
  DatabaseIcon,
  MemoryStickIcon,
} from "@/icons";
import { useLocale, useTranslations } from "next-intl";
import { formatMetricsSnapshotLabel } from "../../lib/metrics-snapshot-time";
import {
  formatCpuMemory,
  formatGpuConfig,
  getComputeShape,
} from "../../catalog/compute-shapes";
import { COMPUTE_PLATFORM_IMAGE, MOCK_ORGANIZATION } from "../../catalog/resources";
import { getCompartmentLabel } from "../../lib/compartments";
import { estimateGpuVramTotalGb } from "../../lib/instance-telemetry";
import type { ComputeInstanceRecord } from "../../mock/types";
import ComputeStatusBadge from "../../shared/compute-status-badge";
import { computeStatusTranslationKey } from "../../shared/compute-status-badge";
import DetailPairGrid from "../shared/detail-pair-grid";
import MetricSummaryCard from "../shared/metric-summary-card";
import CopyInline from "../shared/copy-inline";
import type { ComputeDetailsTab } from "../types";

interface OverviewTabProps {
  record: ComputeInstanceRecord;
  onNavigateTab: (tab: ComputeDetailsTab) => void;
}

export default function OverviewTab({ record, onNavigateTab }: OverviewTabProps) {
  const t = useTranslations("compute.details.overview");
  const locale = useLocale();
  const tStatus = useTranslations("compute.status");
  const tCapacity = useTranslations("compute.capacityType");
  const shape = getComputeShape(record.form.shapeId);
  const telemetry = record.telemetry;
  const vramTotal = estimateGpuVramTotalGb(shape);
  const ramTotal = shape?.memoryGB ?? 64;
  const recent = record.activity.slice(0, 5);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricSummaryCard
          icon={<ChipIcon className="size-5" />}
          label={t("cards.gpu")}
          primary={shape?.gpuModel ?? "—"}
          secondary={shape ? formatGpuConfig(shape) : "—"}
        />
        <MetricSummaryCard
          icon={<ComputeCpuIcon className="size-5" />}
          label={t("cards.cpu")}
          primary={shape ? `${shape.totalCpuCores} cores` : "—"}
          secondary={shape?.cpuTopology}
        />
        <MetricSummaryCard
          icon={<MemoryStickIcon className="size-5" />}
          label={t("cards.ram")}
          primary={shape ? `${shape.memoryGB} GB` : "—"}
          secondary={t("cards.systemMemory")}
        />
        <MetricSummaryCard
          icon={<DatabaseIcon className="size-5" />}
          label={t("cards.bootVolume")}
          primary={`${record.bootVolume.sizeGb} GB`}
          secondary={record.bootVolume.encryptionLabel}
        />
      </div>

      <SectionCard title={t("configurationTitle")} description={t("configurationDescription")}>
        <DetailPairGrid
          pairs={[
            { label: t("fields.shape"), value: shape?.displayName ?? record.form.shapeId },
            { label: t("fields.gpu"), value: shape ? formatGpuConfig(shape) : "—" },
            { label: t("fields.cpuMemory"), value: shape ? formatCpuMemory(shape) : "—" },
            {
              label: t("fields.compartment"),
              value: getCompartmentLabel(record.form.compartmentId),
            },
            { label: t("fields.image"), value: COMPUTE_PLATFORM_IMAGE.label },
            {
              label: t("fields.capacity"),
              value: tCapacity(record.form.capacityType),
            },
          ]}
        />
      </SectionCard>

      <div className="grid gap-6 lg:grid-cols-2">
        <SectionCard title={t("instanceDetails")}>
          <DetailPairGrid
            pairs={[
              { label: t("fields.instanceId"), value: <CopyInline value={record.id} /> },
              { label: t("fields.instanceName"), value: record.form.instanceName },
              {
                label: t("fields.status"),
                value: (
                  <ComputeStatusBadge
                    status={record.lifecycleStatus}
                    label={tStatus(computeStatusTranslationKey(record.lifecycleStatus))}
                  />
                ),
              },
              { label: t("fields.organization"), value: MOCK_ORGANIZATION.name },
              {
                label: t("fields.created"),
                value: new Date(record.createdAt).toLocaleString(),
              },
              {
                label: t("fields.updated"),
                value: new Date(record.updatedAt).toLocaleString(),
              },
            ]}
          />
        </SectionCard>

        <SectionCard title={t("connectivity")}>
          <DetailPairGrid
            pairs={[
              {
                label: t("fields.privateIp"),
                value: record.network.privateIpv4 ? (
                  <CopyInline value={record.network.privateIpv4} />
                ) : (
                  t("values.pendingIp")
                ),
              },
              {
                label: t("fields.publicIp"),
                value: record.network.publicIpv4
                  ? <CopyInline value={record.network.publicIpv4} />
                  : t("values.notConfigured"),
              },
              {
                label: t("fields.fileShares"),
                value: String(record.nfsMounts.length),
              },
            ]}
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            className={`${appCompactBrandOutlineButtonClass} mt-4`}
            onClick={() => onNavigateTab("networking")}
          >
            {t("viewNetworking")}
          </Button>
        </SectionCard>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <SectionCard
          title={t("healthTitle")}
          description={
            telemetry
              ? t("sampleMetricsWithSnapshot", {
                  time: formatMetricsSnapshotLabel(
                    new Date(telemetry.updatedAt),
                    locale,
                  ),
                })
              : t("sampleMetrics")
          }
        >
          {telemetry && record.lifecycleStatus === "RUNNING" && shape && shape.gpuQuantity > 0 ? (
            <div className="space-y-3">
              <HealthRow label={t("gpuUtil")} value={telemetry.gpuUtilPct} />
              <HealthRow
                label={t("vramUtil")}
                value={Math.round((telemetry.gpuMemUsedGb / Math.max(vramTotal, 1)) * 100)}
                variant="warning"
              />
              <HealthRow label={t("cpuUtil")} value={telemetry.cpuUtilPct} />
              <HealthRow
                label={t("ramUtil")}
                value={Math.round((telemetry.ramUsedGb / Math.max(ramTotal, 1)) * 100)}
              />
            </div>
          ) : (
            <p className="text-muted-foreground-sm">{t("healthUnavailable")}</p>
          )}
          <Button
            type="button"
            variant="outline"
            size="sm"
            className={`${appCompactBrandOutlineButtonClass} mt-4`}
            onClick={() => onNavigateTab("monitoring")}
          >
            {t("viewMonitoring")}
          </Button>
        </SectionCard>

        <SectionCard title={t("recentActivity")}>
          {recent.length ? (
            <ul className="space-y-3">
              {recent.map((event) => (
                <li
                  key={event.id}
                  className="border-s-2 border-brand-200 ps-3 dark:border-brand-500/40"
                >
                  <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                    {event.summary}
                  </p>
                  <p className="text-muted-foreground-xs">
                    {new Date(event.timestamp).toLocaleString()}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted-foreground-sm">{t("noActivity")}</p>
          )}
          <Button
            type="button"
            variant="outline"
            size="sm"
            className={`${appCompactBrandOutlineButtonClass} mt-4`}
            onClick={() => onNavigateTab("activity")}
          >
            {t("viewActivity")}
          </Button>
        </SectionCard>
      </div>
    </div>
  );
}

function HealthRow({
  label,
  value,
  variant = "brand",
}: {
  label: string;
  value: number;
  variant?: "brand" | "warning";
}) {
  return (
    <div>
      <div className="mb-1 flex justify-between text-muted-foreground-sm">
        <span>{label}</span>
        <span>{value}%</span>
      </div>
      <LoadPercentBar value={value} variant={variant} />
    </div>
  );
}