"use client";

import { Badge } from "@/components/ui/badge";
import { RadioGroupItem } from "@/components/ui/radio-group";
import { CheckCircleIcon } from "@/icons";
import { cn } from "@/utils";
import type { GpuComputeProfile } from "../mock/types";
import { useClientBillingCurrency } from "@/components/main/billing/hooks/use-client-billing-currency";
import { formatUsdDemoAmount } from "@/components/main/billing/lib/money";
import { useTranslations } from "next-intl";

interface ComputePresetCardProps {
  preset: GpuComputeProfile;
  selected: boolean;
}

export default function ComputePresetCard({
  preset,
  selected,
}: ComputePresetCardProps) {
  const t = useTranslations("gpuInstances.wizard.gpu");
  const currency = useClientBillingCurrency();

  return (
    <label
      className={cn(
        "relative block cursor-pointer rounded-md border p-2.5 pe-8 transition-[border-color,background-color] duration-200 motion-reduce:transition-none hover:border-brand-300 dark:hover:border-brand-500/50",
        selected
          ? "border-brand-500 bg-brand-50/40 ring-2 ring-brand-500/20 dark:border-brand-400 dark:bg-brand-500/10"
          : "border-gray-200 dark:border-gray-700",
      )}
    >
      <span className="absolute size-px overflow-hidden whitespace-nowrap border-0 p-0 opacity-0">
        <RadioGroupItem
          value={preset.id}
          className="size-4 border-0 shadow-none"
          aria-label={preset.name}
        />
      </span>
      {selected ? (
        <CheckCircleIcon
          className="pointer-events-none absolute end-2 top-2 z-1 size-4 text-brand-emphasis"
          aria-hidden
        />
      ) : null}
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-2 gap-y-1">
        <p className="text-sm leading-5 font-semibold text-gray-900 dark:text-white/90">
          {preset.name}
        </p>
        {preset.recommendedFor ? (
          <Badge variant="light" color="primary" size="sm">
            {t("presetRecommendedBadge")}
          </Badge>
        ) : null}
        <p className="col-span-2 text-sm text-gray-600 dark:text-gray-300">
          {t("presetSpec", { vcpu: preset.vcpu, ram: preset.ramGb })}
        </p>
        {preset.additionalHourlyPrice != null ? (
          <p className="col-span-2 text-muted-foreground-xs">
            {t("presetAddonPrice", {
              price: formatUsdDemoAmount(preset.additionalHourlyPrice, currency),
            })}
          </p>
        ) : null}
      </div>
    </label>
  );
}