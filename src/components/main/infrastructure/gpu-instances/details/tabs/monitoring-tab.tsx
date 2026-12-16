"use client";

import ChartAxisUnitHint, {
  type ChartAxisUnit,
} from "@/components/common/chart-axis-unit-hint";
import ChartHeaderAside from "@/components/common/chart-header-aside";
import SectionCard from "@/components/common/section-card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTheme } from "@/context/theme-context";
import {
  ChipIcon,
  ComputeCpuIcon,
  MemoryStickIcon,
  RegenerateIcon,
} from "@/icons";
import { BRAND_PRIMARY } from "@/lib/brand-colors";
import type { ApexOptions } from "apexcharts";
import { useTranslations } from "next-intl";
import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
import { getOffering } from "../../lib/compatibility";
import { formatVcpuRam } from "../../lib/format-instance";
import {
  buildTelemetrySeries,
  formatTelemetryAxisTime,
  type TelemetryRange,
} from "../../lib/instance-telemetry";
import { createTelemetrySnapshot } from "../../lib/instance-record";
import { useGpuInstancesStore } from "../../hooks/use-gpu-instances-store";
import type { GpuInstanceRecord } from "../../mock/types";
import MetricSummaryCard from "../shared/metric-summary-card";
import { gpuCompactOutlineActionClass } from "../../shared/gpu-button-classes";

const ReactApexChart = dynamic(() => import("react-apexcharts"), { ssr: false });

interface MonitoringTabProps {
  record: GpuInstanceRecord;
}

export default function MonitoringTab({ record }: MonitoringTabProps) {
  const t = useTranslations("gpuInstances.details.monitoring");
  const { theme } = useTheme();
  const { refreshInstanceTelemetry } = useGpuInstancesStore();
  const [range, setRange] = useState<TelemetryRange>("1h");

  const offering = getOffering(record.form.gpuOfferingId);
  const profile = offering?.supportedComputeProfiles.find(
    (p) => p.id === record.form.computeProfileId,
  );
  const vramTotal = (offering?.vramGb ?? 48) * (record.form.gpuQuantity || 1);
  const ramTotal = profile?.ramGb ?? 64;
  const { ram } = formatVcpuRam(record);

  const unavailable =
    record.status === "provisioning" ||
    record.status === "failed" ||
    record.status === "starting" ||
    record.status === "stopping" ||
    record.status === "restarting" ||
    record.status === "deleting";

  const snapshot =
    record.telemetry ??
    createTelemetrySnapshot(record.id, vramTotal, parseInt(ram, 10) || ramTotal);

  const series = useMemo(
    () =>
      buildTelemetrySeries(snapshot, range, vramTotal, ramTotal, record.status),
    [snapshot, range, vramTotal, ramTotal, record.status],
  );

  const latest = series[series.length - 1];
  const isDark = theme === "dark";

  const onRefresh = () => refreshInstanceTelemetry(record.id);

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-gray-600 dark:text-gray-300">{t("demoLabel")}</p>
        <div className="flex flex-wrap items-center gap-2">
          <Select value={range} onValueChange={(v) => setRange(v as TelemetryRange)}>
            <SelectTrigger size="sm" className="w-36 shrink-0">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1h">{t("ranges.1h")}</SelectItem>
              <SelectItem value="6h">{t("ranges.6h")}</SelectItem>
              <SelectItem value="24h">{t("ranges.24h")}</SelectItem>
              <SelectItem value="7d">{t("ranges.7d")}</SelectItem>
            </SelectContent>
          </Select>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className={gpuCompactOutlineActionClass}
            onClick={onRefresh}
            disabled={record.status !== "running"}
          >
            <RegenerateIcon className="size-4" />
            {t("refresh")}
          </Button>
        </div>
      </div>

      {unavailable ? (
        <SectionCard title={t("unavailableTitle")}>
          <p className="text-muted-foreground-sm">{t(`state.${record.status}`)}</p>
        </SectionCard>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricSummaryCard
          icon={<ChipIcon className="size-5" />}
          label={t("cards.gpu")}
          primary={`${latest?.gpuPct ?? snapshot.gpuUtilPct}%`}
          secondary={t("cards.utilization")}
        />
        <MetricSummaryCard
          icon={<ChipIcon className="size-5" />}
          label={t("cards.vram")}
          primary={`${latest?.gpuMemGb ?? snapshot.gpuMemUsedGb} GB`}
          secondary={t("cards.ofTotal", { total: vramTotal })}
        />
        <MetricSummaryCard
          icon={<ComputeCpuIcon className="size-5" />}
          label={t("cards.cpu")}
          primary={`${latest?.cpuPct ?? snapshot.cpuUtilPct}%`}
          secondary={t("cards.utilization")}
        />
        <MetricSummaryCard
          icon={<MemoryStickIcon className="size-5" />}
          label={t("cards.ram")}
          primary={`${latest?.ramGb ?? snapshot.ramUsedGb} GB`}
          secondary={t("cards.ofTotal", { total: ramTotal })}
        />
      </div>

      <div className="grid min-w-0 gap-6 lg:grid-cols-2">
        <TelemetryChart
          title={t("charts.gpu")}
          axisUnit="percent"
          isDark={isDark}
          range={range}
          categories={series.map((p) => formatTelemetryAxisTime(p.t, range))}
          data={series.map((p) => p.gpuPct)}
          unit="%"
          max={100}
        />
        <TelemetryChart
          title={t("charts.vram")}
          axisUnit="gigabytes"
          isDark={isDark}
          range={range}
          categories={series.map((p) => formatTelemetryAxisTime(p.t, range))}
          data={series.map((p) => p.gpuMemGb)}
          unit=" GB"
        />
        <TelemetryChart
          title={t("charts.cpu")}
          axisUnit="percent"
          isDark={isDark}
          range={range}
          categories={series.map((p) => formatTelemetryAxisTime(p.t, range))}
          data={series.map((p) => p.cpuPct)}
          unit="%"
          max={100}
        />
        <TelemetryChart
          title={t("charts.ram")}
          axisUnit="gigabytes"
          isDark={isDark}
          range={range}
          categories={series.map((p) => formatTelemetryAxisTime(p.t, range))}
          data={series.map((p) => p.ramGb)}
          unit=" GB"
        />
      </div>

      {record.status === "stopped" ? (
        <p className="text-muted-foreground-sm">{t("stoppedNote")}</p>
      ) : null}
    </div>
  );
}

function TelemetryChart({
  title,
  axisUnit,
  isDark,
  range,
  categories,
  data,
  unit,
  max,
}: {
  title: string;
  axisUnit: ChartAxisUnit;
  isDark: boolean;
  range: TelemetryRange;
  categories: string[];
  data: number[];
  unit: string;
  max?: number;
}) {
  const options: ApexOptions = useMemo(
    () => ({
      chart: {
        type: "line",
        fontFamily: "Poppins, sans-serif",
        toolbar: { show: false },
        zoom: { enabled: false },
        parentHeightOffset: 0,
        width: "100%",
      },
      colors: [BRAND_PRIMARY],
      stroke: { curve: "smooth", width: 2 },
      dataLabels: { enabled: false },
      grid: {
        borderColor: isDark ? "#344054" : "#E4E7EC",
        strokeDashArray: 4,
      },
      xaxis: {
        categories,
        labels: {
          style: { colors: isDark ? "#98A2B3" : "#667085", fontSize: "11px" },
          rotate: range === "24h" ? -45 : 0,
        },
        axisBorder: { show: false },
        axisTicks: { show: false },
      },
      yaxis: {
        max,
        labels: {
          formatter: (v) => `${Math.round(v)}${unit}`,
          style: { colors: isDark ? "#98A2B3" : "#667085", fontSize: "11px" },
        },
      },
      tooltip: { theme: isDark ? "dark" : "light" },
    }),
    [categories, isDark, max, range, unit],
  );

  return (
    <SectionCard
      title={title}
      compact
      className="min-w-0"
      headerAside={
        <ChartHeaderAside>
          <ChartAxisUnitHint unit={axisUnit} />
        </ChartHeaderAside>
      }
    >
      <div className="min-w-0 w-full touch-pan-y">
        <ReactApexChart
          type="line"
          height={220}
          width="100%"
          options={options}
          series={[{ name: title, data }]}
        />
      </div>
    </SectionCard>
  );
}