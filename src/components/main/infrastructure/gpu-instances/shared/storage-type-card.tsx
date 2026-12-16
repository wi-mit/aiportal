"use client";

import { RadioGroupItem } from "@/components/ui/radio-group";
import { BarChartIcon, BoltIcon, CheckCircleIcon, DatabaseIcon } from "@/icons";
import { cn } from "@/utils";
import type { StorageTypeOption } from "../mock/types";
import { useClientBillingCurrency } from "@/components/main/billing/hooks/use-client-billing-currency";
import { formatDemoZeroUsd } from "@/lib/demo-pricing";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

interface StorageTypeCardProps {
  plan: StorageTypeOption;
  selected: boolean;
  disabled?: boolean;
}

const planIcons: Record<string, ReactNode> = {
  "standard-ssd": <DatabaseIcon className="size-5" aria-hidden />,
  "premium-ssd": <BarChartIcon className="size-5" aria-hidden />,
  nvme: <BoltIcon className="size-5" aria-hidden />,
};

function shortKeyForPlan(planId: string) {
  if (planId === "standard-ssd" || planId === "premium-ssd" || planId === "nvme") {
    return `types.${planId}.short` as const;
  }
  return null;
}

export default function StorageTypeCard({ plan, selected, disabled }: StorageTypeCardProps) {
  const t = useTranslations("gpuInstances.wizard.storage");
  const currency = useClientBillingCurrency();
  const shortKey = shortKeyForPlan(plan.id);
  const shortText = shortKey ? t(shortKey) : plan.description;

  return (
    <label
      className={cn(
        "relative flex items-start gap-2.5 rounded-md border py-2.5 ps-2.5 pe-3 transition-[border-color,background-color] duration-200 motion-reduce:transition-none",
        disabled
          ? "cursor-not-allowed opacity-55"
          : "cursor-pointer hover:border-brand-300 dark:hover:border-brand-500/50",
        selected && !disabled
          ? "border-brand-500 bg-brand-50/50 ring-2 ring-brand-500/20 dark:border-brand-400 dark:bg-brand-500/10"
          : "border-gray-200 bg-white dark:border-gray-700 dark:bg-white/3",
      )}
    >
      <RadioGroupItem
        value={plan.id}
        disabled={disabled}
        aria-label={plan.label}
        className="pointer-events-none absolute start-0 top-0 size-0 overflow-hidden border-0 p-0 opacity-0 shadow-none after:hidden [&_[data-slot=radio-group-indicator]]:hidden"
      />
      {selected && !disabled ? (
        <CheckCircleIcon
          className="absolute end-2 top-2 size-4 text-brand-emphasis"
          aria-hidden
        />
      ) : null}
      <span
        className={cn(
          "flex size-10 shrink-0 items-center justify-center rounded-md bg-gray-50 text-brand-500 dark:bg-white/5 dark:text-brand-200",
          disabled && "opacity-60",
        )}
      >
        {planIcons[plan.id] ?? <DatabaseIcon className="size-5" aria-hidden />}
      </span>
      <div className="min-w-0 flex-1 pe-4">
        <p className="text-sm font-semibold text-gray-900 dark:text-white/90">{plan.label}</p>
        <p className="mt-0.5 text-xs leading-snug text-gray-600 dark:text-gray-300">{shortText}</p>
        <p className="mt-1 text-muted-foreground-xs">
          {t("planRange", { min: plan.minBootGb, max: plan.maxBootGb })}
        </p>
        {plan.demoHourlyPerGb != null ? (
          <p className="mt-0.5 text-muted-foreground-xs">
            {t("planPrice", { rate: formatDemoZeroUsd(currency) })}
          </p>
        ) : (
          <p className="mt-0.5 text-muted-foreground-xs">{t("pricingUnavailable")}</p>
        )}
      </div>
    </label>
  );
}