"use client";

import ChartAxisUnitHint from "@/components/common/chart-axis-unit-hint";
import ChartHeaderAside from "@/components/common/chart-header-aside";
import SectionCard from "@/components/common/section-card";
import MetricSummaryCard from "@/components/main/infrastructure/gpu-instances/details/shared/metric-summary-card";
import {
  listingTableBodyCellClass,
  listingTableHeaderCellClass,
} from "@/components/common/listing/listing-classes";
import ListingTableHeaderRow from "@/components/common/listing/listing-table-header-row";
import ListingTableShell from "@/components/common/listing/listing-table-shell";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import { useTheme } from "@/context/theme-context";
import { ComputeCpuIcon, RegenerateIcon, TaskIcon } from "@/icons";
import { CHART_SERIES } from "@/lib/brand-colors";
import { cn } from "@/utils";
import type { ApexOptions } from "apexcharts";
import { useTranslations } from "next-intl";
import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
import {
  buildDeploymentMonitoringSeries,
  buildMonitoringRequestRows,
  summarizeMonitoring,
  type DeploymentMonitoringRange,
} from "../../lib/deployment-monitoring-telemetry";
import type { ModelDeploymentRecord } from "../../mock/types";
import { appBrandOutlineButtonClass } from "@/components/common/app-button-classes";
import { appWizardMetaBadgeProps } from "@/components/common/app-badge-classes";
import { Badge } from "@/components/ui/badge";
import { Link } from "@/i18n/navigation";

const ReactApexChart = dynamic(() => import("react-apexcharts"), { ssr: false });

interface MonitoringTabProps {
  deployment: ModelDeploymentRecord;
}

export default function DeploymentMonitoringTab({ deployment }: MonitoringTabProps) {
  const t = useTranslations("aiModels.deployments.details.monitoring");
  const { theme } = useTheme();
  const [range, setRange] = useState<DeploymentMonitoringRange>("24h");
  const [tick, setTick] = useState(0);
  const seed = deployment.monitoringSeed ?? 1;
  const streaming = deployment.inferenceMode !== "batch";

  const points = useMemo(
    () => buildDeploymentMonitoringSeries(seed + tick, range),
    [range, seed, tick],
  );
  const summary = useMemo(() => summarizeMonitoring(points, streaming), [points, streaming]);
  const rows = useMemo(
    () => buildMonitoringRequestRows(seed, deployment.simulatedTests),
    [deployment.simulatedTests, seed],
  );

  const unavailable =
    deployment.status === "provisioning" ||
    deployment.status === "failed" ||
    deployment.status === "stopped";

  const isDark = theme === "dark";
  const chartColors = [...CHART_SERIES];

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
    yaxis: { labels: { style: axisLabelStyle } },
    colors: chartColors,
    legend: { labels: { colors: isDark ? "#e5e7eb" : "#374151" } },
  };

  const latencyOptions: ApexOptions = {
    ...baseOptions,
    yaxis: {
      labels: {
        style: axisLabelStyle,
        formatter: (value) => `${Math.round(Number(value))}`,
      },
    },
  };

  const countAxisOptions: ApexOptions = {
    ...baseOptions,
    yaxis: {
      labels: {
        style: axisLabelStyle,
        formatter: (value) => String(Math.round(Number(value))),
      },
    },
    tooltip: {
      y: {
        formatter: (value) => String(Math.round(Number(value))),
      },
    },
  };

  if (unavailable) {
    return (
      <SectionCard title={t("title")} description={t("subtitle")}>
        <p className="text-sm text-gray-600 dark:text-gray-300">{t("unavailable")}</p>
        {deployment.status === "stopped" ? (
          <Button
            type="button"
            variant="outline"
            className={cn(appBrandOutlineButtonClass, "mt-3")}
            nativeButton={false}
            render={<Link href={`/ai-models/deployments/${deployment.id}?tab=playground`} />}
          >
            {t("playgroundLink")}
          </Button>
        ) : null}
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
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setTick((n) => n + 1)}
          >
            <RegenerateIcon className="me-1 size-4" />
            {t("refresh")}
          </Button>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricSummaryCard
          icon={<TaskIcon className="size-4" />}
          label={t("kpi.requests")}
          primary={String(summary.requests)}
        />
        <MetricSummaryCard
          icon={<ComputeCpuIcon className="size-4" />}
          label={t("kpi.successRate")}
          primary={`${summary.successRate}%`}
        />
        <MetricSummaryCard
          icon={<ComputeCpuIcon className="size-4" />}
          label={t("kpi.latency")}
          primary={`${summary.avgLatencyMs} ms`}
        />
        <MetricSummaryCard
          icon={<RegenerateIcon className="size-4" />}
          label={t("kpi.errorRate")}
          primary={`${summary.errorRate}%`}
        />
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
            options={countAxisOptions}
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
            options={latencyOptions}
            series={[{ name: t("charts.latency"), data: points.map((p) => p.latencyMs) }]}
          />
        </SectionCard>
        <SectionCard
          title={t("charts.tokens")}
          className="xl:col-span-2"
          compact
          headerAside={
            <ChartHeaderAside>
              <ChartAxisUnitHint unit="count" />
            </ChartHeaderAside>
          }
        >
          <ReactApexChart
            type="bar"
            height={260}
            options={countAxisOptions}
            series={[
              { name: t("charts.inputTokens"), data: points.map((p) => p.inputTokens) },
              { name: t("charts.outputTokens"), data: points.map((p) => p.outputTokens) },
            ]}
          />
        </SectionCard>
      </div>

      <SectionCard title={t("requestsTable")}>
        <ListingTableShell>
          <Table>
            <ListingTableHeaderRow>
              <TableCell isHeader className={listingTableHeaderCellClass}>
                {t("table.timestamp")}
              </TableCell>
              <TableCell isHeader className={listingTableHeaderCellClass}>
                {t("table.type")}
              </TableCell>
              <TableCell isHeader className={listingTableHeaderCellClass}>
                {t("table.status")}
              </TableCell>
              <TableCell isHeader className={listingTableHeaderCellClass}>
                {t("table.latency")}
              </TableCell>
              <TableCell isHeader className={listingTableHeaderCellClass}>
                {t("table.tokens")}
              </TableCell>
            </ListingTableHeaderRow>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row.id}>
                  <TableCell className={listingTableBodyCellClass}>
                    {new Intl.DateTimeFormat(undefined, {
                      dateStyle: "medium",
                      timeStyle: "short",
                    }).format(new Date(row.timestamp))}
                  </TableCell>
                  <TableCell className={listingTableBodyCellClass}>
                    {row.requestType}
                    {row.source === "simulated-test" ? ` · ${t("table.playgroundTest")}` : ""}
                  </TableCell>
                  <TableCell className={listingTableBodyCellClass}>{row.status}</TableCell>
                  <TableCell className={listingTableBodyCellClass}>{row.latencyMs} ms</TableCell>
                  <TableCell className={listingTableBodyCellClass}>{row.tokens}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </ListingTableShell>
      </SectionCard>
    </div>
  );
}