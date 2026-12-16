"use client";

import { useTranslations } from "next-intl";
import type { PoolId, TimeRangeOption } from "../data";
import ComputePowerChart from "./compute-power-chart";
import GpuHealthChart from "./gpu-health-chart";

export default function InfrastructureCapabilities({
  poolId = "all",
  timeRange = "24h",
}: {
  poolId?: PoolId;
  timeRange?: TimeRangeOption;
}) {
  const t = useTranslations("infrastructureOverview");

  return (
    <section className="mb-6">
      <h2 className="mb-4 text-base font-semibold text-gray-800 dark:text-white/90">
        {t("capabilitiesHeading")}
      </h2>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <ComputePowerChart poolId={poolId} timeRange={timeRange} />
        <GpuHealthChart poolId={poolId} timeRange={timeRange} />
      </div>
    </section>
  );
}
