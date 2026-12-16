"use client";

import KeyValueRow from "@/components/common/key-value-row";
import type { DeploymentScalePreset } from "@/components/main/paas-journeys/mock/deployment-scale-presets";
import { useFormatter, useTranslations } from "next-intl";

interface DeploymentScaleMetricsGridProps {
  preset: DeploymentScalePreset;
}

const DEMO_RATE_PER_M = 0;

export default function DeploymentScaleMetricsGrid({ preset }: DeploymentScaleMetricsGridProps) {
  const t = useTranslations("aiModels.deployments.wizard.compute.scaleMetricsGrid");
  const format = useFormatter();

  const money = (value: number) =>
    format.number(value, { style: "currency", currency: "AED", maximumFractionDigits: 2 });

  return (
    <div className="space-y-2 rounded-md border border-gray-200 bg-gray-50 p-3 dark:border-gray-800 dark:bg-white/5">
      <p className="text-xs font-semibold text-brand-emphasis">
        {t("title", { label: preset.label, position: preset.index + 1 })}
      </p>
      <KeyValueRow label={t("maxTokens")} value={format.number(preset.maxTokens)} />
      <KeyValueRow label={t("contextWindow")} value={format.number(preset.contextWindow)} />
      <KeyValueRow label={t("inputPerM")} value={money(DEMO_RATE_PER_M)} />
      <KeyValueRow label={t("cachedInputPerM")} value={money(DEMO_RATE_PER_M)} />
      <KeyValueRow label={t("outputPerM")} value={money(DEMO_RATE_PER_M)} />
    </div>
  );
}