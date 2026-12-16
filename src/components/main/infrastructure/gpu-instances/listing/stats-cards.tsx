"use client";

import { BarChartIcon, ComputeCpuIcon, ServerStackIcon, StopIcon } from "@/icons";
import { useTranslations } from "next-intl";
import ListingStatCard from "@/components/common/listing/listing-stat-card";

interface GpuInstancesStatsProps {
  stats: {
    total: number;
    running: number;
    stopped: number;
    gpus: number;
  };
  activeStatusFilter?: string;
  onStatusFilter?: (
    status: "running" | "stopped" | "provisioned" | "all",
  ) => void;
}

export default function GpuInstancesStats({
  stats,
  activeStatusFilter,
  onStatusFilter,
}: GpuInstancesStatsProps) {
  const t = useTranslations("gpuInstances.listing.stats");

  return (
    <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-4">
      <ListingStatCard
        title={t("total")}
        value={stats.total}
        description={t("totalHint")}
        icon={<ServerStackIcon />}
      />
      <ListingStatCard
        title={t("running")}
        value={stats.running}
        description={t("runningHint")}
        icon={<BarChartIcon className="size-5" />}
        badge={{ label: t("live"), color: "operational" }}
        active={activeStatusFilter === "running"}
        onClick={() =>
          onStatusFilter?.(activeStatusFilter === "running" ? "all" : "running")
        }
      />
      <ListingStatCard
        title={t("stopped")}
        value={stats.stopped}
        description={t("stoppedHint")}
        icon={<StopIcon className="size-5" />}
        badge={{ label: t("idle"), color: "gray" }}
        active={activeStatusFilter === "stopped"}
        onClick={() =>
          onStatusFilter?.(activeStatusFilter === "stopped" ? "all" : "stopped")
        }
      />
      <ListingStatCard
        title={t("gpus")}
        value={stats.gpus}
        description={t("gpusHint")}
        icon={<ComputeCpuIcon />}
        badge={{ label: t("allocated"), color: "warning" }}
        active={activeStatusFilter === "provisioned"}
        onClick={() =>
          onStatusFilter?.(
            activeStatusFilter === "provisioned" ? "all" : "provisioned",
          )
        }
      />
    </div>
  );
}