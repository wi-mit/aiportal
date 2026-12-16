"use client";

import KeyValueRow from "@/components/common/key-value-row";
import InstanceStatusBadge from "@/components/common/instance-status-badge";
import { appOutlineButtonClass } from "@/components/common/app-button-classes";
import { Button } from "@/components/ui/button";
import { RegenerateIcon, XIcon } from "@/icons";
import { cn } from "@/utils";
import { useClientBillingCurrency } from "@/components/main/billing/hooks/use-client-billing-currency";
import {
  DEMO_ELASTIC_GPU_HOUR_USD,
  DEMO_ELASTIC_MONTHLY_730_USD,
  DEMO_ELASTIC_STORAGE_HOUR_USD,
  DEMO_ELASTIC_TOTAL_HOUR_USD,
  formatDemoHourlyRate,
  formatDemoHourlyTotal,
} from "@/lib/demo-catalog-money";
import { useTranslations } from "next-intl";
import { useState } from "react";

interface SelectedInstancePanelProps {
  onStopClick: () => void;
  onRestartClick: () => void;
  restartBusy?: boolean;
}

export default function SelectedInstancePanel({
  onStopClick,
  onRestartClick,
  restartBusy = false,
}: SelectedInstancePanelProps) {
  const t = useTranslations("manageElasticInstances.selected");
  const currency = useClientBillingCurrency();
  const gpuHour = formatDemoHourlyRate(DEMO_ELASTIC_GPU_HOUR_USD, currency);
  const storageHour = formatDemoHourlyRate(DEMO_ELASTIC_STORAGE_HOUR_USD, currency);
  const totalHour = formatDemoHourlyTotal(DEMO_ELASTIC_TOTAL_HOUR_USD, currency);
  const monthlyEstimate = formatDemoHourlyTotal(DEMO_ELASTIC_MONTHLY_730_USD, currency);
  const [detailTab, setDetailTab] = useState<"overview" | "metrics" | "activity">(
    "overview",
  );
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) {
    return null;
  }

  return (
    <section className="overflow-hidden rounded-md border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/3 xl:sticky xl:top-4">
      <div className="flex items-center justify-between border-b border-gray-200 px-5 py-3 dark:border-gray-800">
        <p className="text-xs font-semibold tracking-wide text-gray-500 uppercase dark:text-gray-400">
          {t("panelEyebrow")}
        </p>
        <button
          type="button"
          className="inline-flex size-8 items-center justify-center rounded-md text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-800 dark:hover:text-gray-200"
          aria-label={t("closePanel")}
          onClick={() => setDismissed(true)}
        >
          <XIcon className="size-4" />
        </button>
      </div>

      <div className="space-y-5 p-5">
        <div>
          <p className="text-lg font-semibold text-gray-900 dark:text-white/90">
            llm-inference-03
          </p>
          <p className="mt-1 text-muted-foreground-sm">
            {t("meta")}
          </p>
          <InstanceStatusBadge
            className="mt-3"
            label={t("statusRunning")}
            tone="running"
          />
        </div>

        <div
          className="flex gap-1 rounded-md border border-gray-200 p-1 dark:border-gray-700"
          role="tablist"
        >
          {(["overview", "metrics", "activity"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={detailTab === tab}
              onClick={() => setDetailTab(tab)}
              className={cn(
                "flex-1 rounded-md px-2 py-1.5 text-xs font-medium capitalize",
                detailTab === tab
                  ? "bg-brand-500 text-white dark:bg-brand-500"
                  : "text-gray-600 dark:text-gray-400",
              )}
            >
              {t(`detailTabs.${tab}`)}
            </button>
          ))}
        </div>

        <div className="space-y-2 border-b border-gray-200 pb-4 dark:border-gray-800">
          <KeyValueRow label={t("specProject")} value={t("specProjectValue")} />
          <KeyValueRow label={t("specGpu")} value={t("specGpuValue")} />
          <KeyValueRow label={t("specStorage")} value={t("specStorageValue")} />
          <KeyValueRow label={t("specIp")} value={t("specIpValue")} />
        </div>

        <div className="space-y-2">
          <p className="text-sm font-semibold text-gray-800 dark:text-white/90">
            {t("costHeading")}
          </p>
          <KeyValueRow label={t("costGpu")} value={gpuHour} />
          <KeyValueRow label={t("costStorage")} value={storageHour} />
          <p className="pt-2 text-end">
            <span className="kpi-value-duco text-2xl text-brand-emphasis">{totalHour}</span>
            <span className="ms-1 text-sm text-gray-500">/ hr</span>
          </p>
          <p className="text-muted-foreground-xs">
            {t("monthlyEstimate", { estimate: monthlyEstimate })}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <Button
            type="button"
            variant="outline"
            className={cn(
              appOutlineButtonClass,
              "border-brand-magenta-300 text-brand-magenta-600 hover:bg-brand-magenta-50 dark:border-brand-magenta-500/40 dark:text-brand-magenta-400",
            )}
            onClick={onStopClick}
          >
            {t("stop")}
          </Button>
          <Button
            type="button"
            variant="outline"
            className={cn(appOutlineButtonClass, "gap-1.5")}
            disabled={restartBusy}
            onClick={onRestartClick}
          >
            <RegenerateIcon className="size-4" />
            {t("restart")}
          </Button>
        </div>
        <p className="text-center text-xs text-gray-400">{t("hoverHint")}</p>
      </div>
    </section>
  );
}
