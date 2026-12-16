"use client";

import { ComputeInstancesProvider } from "@/components/main/compute/hooks/use-compute-store";
import { useState } from "react";
import InfrastructureCapabilities from "./capabilities";
import { getOverviewKpiMetrics, type PoolId, type TimeRangeOption } from "./data";
import InfrastructureFilterBar from "./filter-bar";
import InfrastructureKpiMetrics from "./kpi-metrics";
import InfrastructurePageHeader from "./page-header";
import WorkloadTable from "./workload-table";

export default function InfrastructureOverview() {
  const [poolId, setPoolId] = useState<PoolId>("all");
  const [timeRange, setTimeRange] = useState<TimeRangeOption>("24h");

  return (
    <ComputeInstancesProvider>
      <div className="pb-2">
        <InfrastructurePageHeader />
        <InfrastructureFilterBar
          poolId={poolId}
          onPoolChange={setPoolId}
          timeRange={timeRange}
          onTimeRangeChange={setTimeRange}
        />
        <InfrastructureKpiMetrics metrics={getOverviewKpiMetrics(poolId, timeRange)} />
        <InfrastructureCapabilities poolId={poolId} timeRange={timeRange} />
        <WorkloadTable poolId={poolId} />
      </div>
    </ComputeInstancesProvider>
  );
}
