"use client";

import ListingStatCard from "@/components/common/listing/listing-stat-card";
import {
  BarChartIcon,
  ComputeCpuIcon,
  ServerStackIcon,
  StopIcon,
} from "@/icons";
import { useTranslations } from "next-intl";

interface StatsProps {
  total: number;
  running: number;
  stopped: number;
  allocatedGpus: number;
}

export default function ComputeStatsCards({
  total,
  running,
  stopped,
  allocatedGpus,
}: StatsProps) {
  const t = useTranslations("compute.listing.stats");

  return (
    <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-4">
      <ListingStatCard
        title={t("total")}
        value={total}
        description={t("totalHint")}
        icon={<ServerStackIcon />}
      />
      <ListingStatCard
        title={t("running")}
        value={running}
        description={t("runningHint")}
        icon={<BarChartIcon className="size-5" />}
        badge={{ label: t("live"), color: "operational" }}
      />
      <ListingStatCard
        title={t("stopped")}
        value={stopped}
        description={t("stoppedHint")}
        icon={<StopIcon className="size-5" />}
      />
      <ListingStatCard
        title={t("gpus")}
        value={allocatedGpus}
        description={t("gpusHint")}
        icon={<ComputeCpuIcon />}
      />
    </div>
  );
}