"use client";

import MetricSummaryCard from "@/components/main/compute/details/shared/metric-summary-card";
import { DatabaseIcon, TaskIcon } from "@/icons";
import { useTranslations } from "next-intl";

interface MlServiceStatsProps {
  total: number;
  running: number;
  completed: number;
  failed: number;
}

export default function MlServiceStats({
  total,
  running,
  completed,
  failed,
}: MlServiceStatsProps) {
  const t = useTranslations("mlService.listing.stats");
  return (
    <div className="mb-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <MetricSummaryCard icon={<TaskIcon className="size-5" />} label={t("total")} primary={String(total)} />
      <MetricSummaryCard icon={<TaskIcon className="size-5" />} label={t("running")} primary={String(running)} />
      <MetricSummaryCard icon={<DatabaseIcon className="size-5" />} label={t("completed")} primary={String(completed)} />
      <MetricSummaryCard icon={<DatabaseIcon className="size-5" />} label={t("failed")} primary={String(failed)} />
    </div>
  );
}