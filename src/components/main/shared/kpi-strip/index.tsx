"use client";

import { useClientBillingCurrency } from "@/components/main/billing/hooks/use-client-billing-currency";
import { formatUsdDemoAmount } from "@/components/main/billing/lib/money";
import {
  ComputeCpuIcon,
  MemoryStickIcon,
  ServerStackIcon,
  ThermometerIcon,
} from "@/icons";
import { DEMO_INFRA_CURRENT_BURN_RATE_HOUR_USD } from "@/lib/demo-catalog-money";
import { useTranslations } from "next-intl";
import KpiCard from "./kpi-card";

export interface KpiStripMetrics {
  activeGpus?: number;
  totalGpus?: number;
  activeProgress?: number;
  computeUtilPct?: number;
  vramAllocatedGb?: number;
  vramTotalGb?: number;
  vramProgress?: number;
}

interface KpiStripProps {
  translationNamespace?: string;
  className?: string;
  metrics?: KpiStripMetrics;
}

export default function KpiStrip({
  translationNamespace = "infrastructureOverview.kpi",
  className,
  metrics,
}: KpiStripProps) {
  const t = useTranslations(translationNamespace);
  const currency = useClientBillingCurrency();
  const burnRateHour = formatUsdDemoAmount(
    DEMO_INFRA_CURRENT_BURN_RATE_HOUR_USD,
    currency,
  );
  const activeGpus = metrics?.activeGpus ?? 32;
  const totalGpus = metrics?.totalGpus ?? 48;
  const activeProgress = metrics?.activeProgress ?? 67;
  const computeUtilPct = metrics?.computeUtilPct ?? 72;
  const vramAllocatedGb = metrics?.vramAllocatedGb ?? 640;
  const vramTotalGb = metrics?.vramTotalGb ?? 1024;
  const vramProgress = metrics?.vramProgress ?? 63;

  return (
    <div
      className={`mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-4 ${className ?? ""}`}
    >
      <KpiCard
        title={t("activeGpus.title")}
        icon={<ServerStackIcon />}
        value={
          <>
            <span>{activeGpus}</span>
            <span className="font-normal text-gray-400 dark:text-gray-500">
              {" "}
              {t("activeGpus.valueSuffix", { total: totalGpus })}
            </span>
          </>
        }
        progress={activeProgress}
        badge={{ label: t("activeGpus.badge"), color: "error" }}
      />
      <KpiCard
        title={t("computeUtil.title")}
        icon={<ComputeCpuIcon />}
        value={
          <>
            {computeUtilPct}%
            <span className="text-sm font-normal text-muted-foreground">
              {" "}
              {t("computeUtil.valueSuffix")}
            </span>
          </>
        }
        progress={computeUtilPct}
        badge={{ label: t("computeUtil.badge"), color: "success" }}
      />
      <KpiCard
        title={t("vram.title")}
        icon={<MemoryStickIcon />}
        value={
          <>
            <span>{vramAllocatedGb}</span>
            <span className="font-normal text-gray-400 dark:text-gray-500">
              {" "}
              {t("vram.valueSuffix", { total: vramTotalGb })}
            </span>
          </>
        }
        progress={vramProgress}
        badge={{ label: t("vram.badge"), color: "success" }}
      />
      <KpiCard
        title={t("burnRate.title")}
        icon={<ThermometerIcon />}
        value={
          <>
            {burnRateHour}
            <span className="text-sm font-normal text-muted-foreground">
              {" "}
              {t("burnRate.valueSuffix")}
            </span>
          </>
        }
        progress={0}
        badge={{ label: t("burnRate.badge"), color: "success" }}
      />
    </div>
  );
}
