"use client";

import { appWizardMetaBadgeProps } from "@/components/common/app-badge-classes";
import ChartAxisUnitHint from "@/components/common/chart-axis-unit-hint";
import ChartHeaderAside from "@/components/common/chart-header-aside";
import SectionCard from "@/components/common/section-card";
import MetricSummaryCard from "@/components/main/infrastructure/gpu-instances/details/shared/metric-summary-card";
import {
  buildDeploymentMonitoringSeries,
  buildMonitoringRequestRows,
  summarizeMonitoring,
  type DeploymentMonitoringRange,
} from "@/components/main/ai-models/deployments/lib/deployment-monitoring-telemetry";
import type { DeploymentSimulatedTestRecord } from "@/components/main/ai-models/deployments/mock/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useTheme } from "@/context/theme-context";
import { ComputeCpuIcon, RegenerateIcon, TaskIcon } from "@/icons";
import { CHART_SERIES } from "@/lib/brand-colors";
import type { ApexOptions } from "apexcharts";
import { useTranslations } from "next-intl";
import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
import type { HarnessDeploymentRecord } from "../../mock/types";

const ReactApexChart = dynamic(() => import("react-apexcharts"), { ssr: false });

export default function HarnessMonitoringTab({ record }: { record: HarnessDeploymentRecord }) {
  const t = useTranslations("aiModels.modelServing.harness.details.monitoring");
  const { theme } = useTheme();
  const [range, setRange] = useState<DeploymentMonitoringRange>("24h");
  const [tick, setTick] = useState(0);
  const seed = record.monitoringSeed ?? 1;

  const simulatedTests: DeploymentSimulatedTestRecord[] = useMemo(
    () =>
      (record.simulatedTests ?? []).map((test) => ({
        id: test.id,
        createdAt: test.createdAt,
        promptPreview: test.promptPreview,
        status: test.status === "error" ? "failed" : "success",
        latencyMs: test.latencyMs,
        inputTokens: 32,
        outputTokens: 64,
        inferenceMode: "streaming",
      })),
    [record.simulatedTests],
  );

  const points = useMemo(
    () => buildDeploymentMonitoringSeries(seed + tick, range),
    [range, seed, tick],
  );
  const summary = useMemo(() => summarizeMonitoring(points, true), [points]);
  const rows = useMemo(
    () => buildMonitoringRequestRows(seed, simulatedTests),
    [seed, simulatedTests],
  );

  const unavailable =
    record.status === "provisioning" ||
    record.status === "failed" ||
    record.status === "stopped";

  const isDark = theme === "dark";
  const categories = points.map((p) =>
    new Intl.DateTimeFormat(undefined, { hour: "2-digit", minute: "2-digit" }).format(
      new Date(p.ts),
    ),
  );
  const axisLabelStyle = { colors: isDark ? "#9ca3af" : "#6b7280" };
  const baseOptions: ApexOptions = {
    chart: { toolbar: { show: false }, zoom: { enabled: false } },
    stroke: { curve: "smooth", width: 2 },
    dataLabels: { enabled: false },
    grid: { borderColor: isDark ? "#374151" : "#e5e7eb" },
    xaxis: { categories, labels: { style: axisLabelStyle } },
    colors: [...CHART_SERIES],
  };

  if (unavailable) {
    return (
      <SectionCard title={t("title")} description={t("subtitle")}>
        <p className="text-sm text-muted-foreground-sm">{t("unavailable")}</p>
      </SectionCard>
    );
  }

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Badge {...appWizardMetaBadgeProps}>{t("previewBadge")}</Badge>
        <div className="flex flex-wrap items-center gap-2">
          <Select value={range} onValueChange={(v) => setRange(v as DeploymentMonitoringRange)}>
            <SelectTrigger size="sm" className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1h">{t("ranges.1h")}</SelectItem>
              <SelectItem value="6h">{t("ranges.6h")}</SelectItem>
              <SelectItem value="24h">{t("ranges.24h")}</SelectItem>
              <SelectItem value="7d">{t("ranges.7d")}</SelectItem>
            </SelectContent>
          </Select>
          <Button type="button" variant="outline" size="sm" onClick={() => setTick((n) => n + 1)}>
            <RegenerateIcon className="me-1 size-4" />
            {t("refresh")}
          </Button>
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricSummaryCard icon={<TaskIcon className="size-4" />} label={t("kpi.sessions")} primary={String(summary.requests)} />
        <MetricSummaryCard icon={<ComputeCpuIcon className="size-4" />} label={t("kpi.successRate")} primary={`${summary.successRate}%`} />
        <MetricSummaryCard icon={<ComputeCpuIcon className="size-4" />} label={t("kpi.latency")} primary={`${summary.avgLatencyMs} ms`} />
        <MetricSummaryCard icon={<RegenerateIcon className="size-4" />} label={t("kpi.errorRate")} primary={`${summary.errorRate}%`} />
      </div>
      <div className="grid gap-6 xl:grid-cols-2">
        <SectionCard
          title={t("charts.requests")}
          compact
          headerAside={
            <ChartHeaderAside>
              <ChartAxisUnitHint unit="count" />
            </ChartHeaderAside>
          }
        >
          <ReactApexChart
            type="area"
            height={240}
            options={baseOptions}
            series={[{ name: t("charts.requests"), data: points.map((p) => p.requests) }]}
          />
        </SectionCard>
        <SectionCard
          title={t("charts.latency")}
          compact
          headerAside={
            <ChartHeaderAside>
              <ChartAxisUnitHint unit="milliseconds" />
            </ChartHeaderAside>
          }
        >
          <ReactApexChart
            type="line"
            height={240}
            options={baseOptions}
            series={[{ name: t("charts.latency"), data: points.map((p) => p.latencyMs) }]}
          />
        </SectionCard>
      </div>
      {rows.length === 0 ? (
        <p className="text-sm text-muted-foreground-sm">{t("empty")}</p>
      ) : null}
    </div>
  );
}