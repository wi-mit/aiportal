"use client";

import SectionCard from "@/components/common/section-card";
import LoadPercentBar from "@/components/common/load-percent-bar";
import { Button } from "@/components/ui/button";
import {
  ChipIcon,
  ComputeCpuIcon,
  DatabaseIcon,
  MemoryStickIcon,
} from "@/icons";
import { useTranslations } from "next-intl";
import { getOffering } from "../../lib/compatibility";
import { formatGpuConfig, formatProjectName, formatRegion, formatVcpuRam } from "../../lib/format-instance";
import {
  getInstanceDisplayName,
  resolveEnvironmentImageLabel,
  resolveOperatingSystemLabel,
} from "../../lib/instance-record";
import { resolvePrivateIpDisplay, resolvePublicIpDisplay } from "../../lib/instance-access";
import { getConnectionMethod } from "../../lib/network-configuration";
import { getVpcById } from "../../lib/network-configuration";
import { MOCK_ORGANIZATION, STORAGE_TYPES } from "../../mock/catalog";
import type { GpuInstanceRecord } from "../../mock/types";
import type { SecurityGroupOption } from "../../mock/types";
import MetricSummaryCard from "../shared/metric-summary-card";
import DetailPairGrid from "../shared/detail-pair-grid";
import CopyInline from "../shared/copy-inline";
import type { GpuDetailsTab } from "../types";
import GpuInstanceStatusBadge from "../../shared/gpu-instance-status-badge";
import { gpuCompactOutlineActionClass } from "../../shared/gpu-button-classes";

interface OverviewTabProps {
  record: GpuInstanceRecord;
  securityGroups: SecurityGroupOption[];
  onNavigateTab: (tab: GpuDetailsTab) => void;
}

function formatAllocationLabel(
  allocationType: GpuInstanceRecord["form"]["allocationType"] | undefined,
  translate: (key: "allocation.ON_DEMAND" | "allocation.RESERVED" | "allocation.PREEMPTIBLE") => string,
) {
  if (!allocationType) {
    return "—";
  }
  return translate(`allocation.${allocationType}` as "allocation.ON_DEMAND");
}

export default function OverviewTab({ record, securityGroups, onNavigateTab }: OverviewTabProps) {
  const t = useTranslations("gpuInstances.details.overview");
  const tStatus = useTranslations("gpuInstances.status");
  const tSummary = useTranslations("gpuInstances.wizard.summary");
  const offering = getOffering(record.form.gpuOfferingId);
  const { vcpu, ram } = formatVcpuRam(record);
  const profile = offering?.supportedComputeProfiles.find(
    (p) => p.id === record.form.computeProfileId,
  );
  const storage = STORAGE_TYPES.find((s) => s.id === record.form.bootDiskTypeId);
  const vpc = getVpcById(record.form.vpcId);
  const telemetry = record.telemetry;
  const connection = getConnectionMethod(record.form, securityGroups);
  const publicIp = resolvePublicIpDisplay(record);
  const privateIp = resolvePrivateIpDisplay(record);
  const primaryEndpoint = record.endpoints?.[0];
  const recent = (record.activity ?? []).slice(0, 5);
  const vramTotal = (offering?.vramGb ?? 48) * (record.form.gpuQuantity || 1);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricSummaryCard
          icon={<ChipIcon className="size-5" />}
          label={t("cards.gpu")}
          primary={offering?.model ?? "—"}
          secondary={formatGpuConfig(record)}
        />
        <MetricSummaryCard
          icon={<ComputeCpuIcon className="size-5" />}
          label={t("cards.vcpu")}
          primary={`${vcpu} vCPU`}
          secondary={profile?.name}
        />
        <MetricSummaryCard
          icon={<MemoryStickIcon className="size-5" />}
          label={t("cards.ram")}
          primary={ram}
          secondary={t("cards.systemMemory")}
        />
        <MetricSummaryCard
          icon={<DatabaseIcon className="size-5" />}
          label={t("cards.bootDisk")}
          primary={`${record.form.bootDiskSizeGb} GB`}
          secondary={storage?.label}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <SectionCard title={t("instanceDetails")}>
          <DetailPairGrid
            pairs={[
              { label: t("fields.instanceId"), value: <CopyInline value={record.id} /> },
              { label: t("fields.technicalName"), value: record.form.instanceName },
              { label: t("fields.displayName"), value: getInstanceDisplayName(record) },
              {
                label: t("fields.status"),
                value: (
                  <GpuInstanceStatusBadge status={record.status} label={tStatus(record.status)} />
                ),
              },
              { label: t("fields.region"), value: formatRegion(record) },
              { label: t("fields.organization"), value: MOCK_ORGANIZATION.name },
              { label: t("fields.project"), value: formatProjectName(record.form.projectId) },
              {
                label: t("fields.allocation"),
                value: formatAllocationLabel(record.form.allocationType, tSummary),
              },
              { label: t("fields.os"), value: resolveOperatingSystemLabel(record.form) },
              { label: t("fields.environment"), value: resolveEnvironmentImageLabel(record.form) },
              {
                label: t("fields.created"),
                value: new Date(record.createdAt).toLocaleString(),
              },
              {
                label: t("fields.updated"),
                value: record.updatedAt
                  ? new Date(record.updatedAt).toLocaleString()
                  : "—",
              },
            ]}
          />
        </SectionCard>

        <SectionCard title={t("connectivity")}>
          <DetailPairGrid
            pairs={[
              { label: t("fields.vpc"), value: vpc?.displayName ?? record.form.vpcId },
              {
                label: t("fields.privateIp"),
                value:
                  privateIp === "pending" ? t("values.pendingIp") : <CopyInline value={privateIp} />,
              },
              {
                label: t("fields.publicIp"),
                value:
                  publicIp === "not_configured"
                    ? t("values.notConfigured")
                    : publicIp === "pending"
                      ? t("values.pendingIp")
                      : <CopyInline value={publicIp} />,
              },
              { label: t("fields.accessMethod"), value: t(`access.${connection}`) },
              { label: t("fields.sshStatus"), value: t(`sshStatus.${connection}`) },
              {
                label: t("fields.endpoint"),
                value: primaryEndpoint
                  ? `${primaryEndpoint.hostname} · ${t(`endpointStatus.${primaryEndpoint.status}`)}`
                  : t("values.noEndpoint"),
              },
            ]}
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            className={`${gpuCompactOutlineActionClass} mt-4`}
            onClick={() => onNavigateTab("endpoints")}
          >
            {t("manageEndpoints")}
          </Button>
        </SectionCard>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <SectionCard title={t("healthTitle")} description={t("sampleMetrics")}>
          {telemetry && record.status === "running" ? (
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
                value={Math.round(
                  (telemetry.ramUsedGb / Math.max(parseInt(ram, 10) || 64, 1)) * 100,
                )}
              />
            </div>
          ) : (
            <p className="text-muted-foreground-sm">{t("healthUnavailable")}</p>
          )}
          <Button
            type="button"
            variant="outline"
            size="sm"
            className={`${gpuCompactOutlineActionClass} mt-4`}
            onClick={() => onNavigateTab("monitoring")}
          >
            {t("viewMonitoring")}
          </Button>
        </SectionCard>

        <SectionCard title={t("recentActivity")}>
          {recent.length ? (
            <ul className="space-y-3">
              {recent.map((event) => (
                <li key={event.id} className="border-s-2 border-brand-200 ps-3 dark:border-brand-500/40">
                  <p className="text-sm font-medium text-gray-800 dark:text-white/90">{event.title}</p>
                  <p className="text-muted-foreground-xs">
                    {new Date(event.timestamp).toLocaleString()}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-gray-500">{t("noActivity")}</p>
          )}
          <Button
            type="button"
            variant="outline"
            size="sm"
            className={`${gpuCompactOutlineActionClass} mt-4`}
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