"use client";

import SectionCard from "@/components/common/section-card";
import MetricSummaryCard from "@/components/main/compute/details/shared/metric-summary-card";
import { formatMetricsSnapshotLabel } from "@/components/main/compute/lib/metrics-snapshot-time";
import { useTheme } from "@/context/theme-context";
import { ChipIcon, ComputeCpuIcon, MemoryStickIcon } from "@/icons";
import { BRAND_CYAN, BRAND_PRIMARY, BRAND_PRIMARY_LIGHT } from "@/lib/brand-colors";
import { useLocale, useTranslations } from "next-intl";
import { useMemo } from "react";
import {
  buildNotebookTelemetrySeries,
  formatNotebookAxisTime,
} from "../lib/notebook-telemetry";
import NotebookTelemetryChart from "./notebook-telemetry-chart";

interface NotebookMonitoringTabProps {
  isRunning: boolean;
  showGpu: boolean;
}

export default function NotebookMonitoringTab({
  isRunning,
  showGpu,
}: NotebookMonitoringTabProps) {
  const t = useTranslations("aiModels.notebooks.details.monitoring");
  const locale = useLocale();
  const { theme } = useTheme();

  const telemetry = useMemo(() => buildNotebookTelemetrySeries(), []);
  const latest = telemetry.points.at(-1);
  const categories = useMemo(
    () => telemetry.points.map((point) => formatNotebookAxisTime(point.t, locale)),
    [locale, telemetry.points],
  );

  const chartGridClass = showGpu
    ? "grid min-w-0 gap-6 lg:grid-cols-2 xl:grid-cols-3"
    : "grid min-w-0 gap-6 lg:grid-cols-2";

  return (
    <div className="space-y-6 pb-2">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-0.5">
          <p className="text-sm font-medium text-gray-800 dark:text-white/90">
            {t("rangeLabel")}
          </p>
          <p className="text-xs text-muted-foreground-xs">
            {t("snapshotLabel", {
              time: formatMetricsSnapshotLabel(
                new Date(telemetry.updatedAt),
                locale,
              ),
            })}
          </p>
        </div>
      </div>

      {!isRunning ? (
        <SectionCard title={t("title")} description={t("subtitle")}>
          <p className="text-sm text-muted-foreground-sm">{t("unavailable")}</p>
        </SectionCard>
      ) : (
        <>
          <div
            className={
              showGpu
                ? "grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
                : "grid gap-4 sm:grid-cols-2"
            }
          >
            <MetricSummaryCard
              icon={<ComputeCpuIcon className="size-5" />}
              label={t("cpu")}
              primary={`${latest?.cpuPct ?? 0}%`}
              secondary={t("utilization")}
            />
            <MetricSummaryCard
              icon={<MemoryStickIcon className="size-5" />}
              label={t("ram")}
              primary={`${latest?.ramPct ?? 0}%`}
              secondary={t("utilization")}
            />
            {showGpu ? (
              <MetricSummaryCard
                icon={<ChipIcon className="size-5" />}
                label={t("gpu")}
                primary={`${latest?.gpuPct ?? 0}%`}
                secondary={t("spikeHint")}
              />
            ) : null}
          </div>

          <div className={chartGridClass}>
            <NotebookTelemetryChart
              title={t("charts.cpu")}
              axisUnit="percent"
              categories={categories}
              data={telemetry.points.map((point) => point.cpuPct)}
              color={BRAND_PRIMARY}
            />
            <NotebookTelemetryChart
              title={t("charts.ram")}
              axisUnit="percent"
              categories={categories}
              data={telemetry.points.map((point) => point.ramPct)}
              color={theme === "dark" ? BRAND_PRIMARY_LIGHT : BRAND_PRIMARY}
            />
            {showGpu ? (
              <NotebookTelemetryChart
                title={t("charts.gpu")}
                axisUnit="percent"
                categories={categories}
                data={telemetry.points.map((point) => point.gpuPct)}
                color={BRAND_CYAN}
              />
            ) : null}
          </div>
        </>
      )}
    </div>
  );
}