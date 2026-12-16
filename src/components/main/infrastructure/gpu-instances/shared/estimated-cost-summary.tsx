"use client";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { InfoCircleIcon } from "@/icons";
import { buildGpuPricingEstimate } from "../lib/pricing-line-items";
import { estimateInstanceCost } from "../lib/pricing";
import type { GpuInstanceFormSchema, WizardStepId } from "../lib/schema";
import { useClientBillingCurrency } from "@/components/main/billing/hooks/use-client-billing-currency";
import { formatDemoZeroUsd, SHOW_WIZARD_ESTIMATED_BILLING } from "@/lib/demo-pricing";
import { useTranslations } from "next-intl";

interface EstimatedCostSummaryProps {
  values: GpuInstanceFormSchema;
  compact?: boolean;
  currentStepId?: WizardStepId;
}

function useFormatDemoMoney() {
  const currency = useClientBillingCurrency();
  return (value: number | null) => {
    if (value == null) {
      return null;
    }
    return formatDemoZeroUsd(currency);
  };
}

export default function EstimatedCostSummary({
  values,
  compact = false,
  currentStepId,
}: EstimatedCostSummaryProps) {
  const t = useTranslations("gpuInstances.wizard.cost");
  const tReview = useTranslations("gpuInstances.wizard.review");
  const formatMoney = useFormatDemoMoney();
  const breakdown = estimateInstanceCost(values);
  const pricing = buildGpuPricingEstimate(values);

  if (!SHOW_WIZARD_ESTIMATED_BILLING) {
    return null;
  }

  const partial =
    currentStepId === "basic" ||
    currentStepId === "gpu" ||
    currentStepId === "environment" ||
    (currentStepId === "storage" && breakdown.storageHourly == null) ||
    (currentStepId === "network" && breakdown.networkHourly == null) ||
    (currentStepId === "endpoint" && values.endpointEnabled);

  const billingTooltipLines = [t("billingNote")];
  if (partial) {
    billingTooltipLines.push(t("partialEstimate"));
  }
  if (breakdown.pricingIncomplete && values.gpuOfferingId) {
    billingTooltipLines.push(t("selectGpuCompute"));
  }
  if (compact && currentStepId === "review" && !pricing.complete) {
    billingTooltipLines.push(tReview("billing.partialKnown"));
  }

  if (compact && currentStepId === "review") {
    return (
      <div className="space-y-2 border-t border-gray-200 pt-3 dark:border-gray-800">
        <EstimatedBillingTitle title={t("title")} lines={billingTooltipLines} />
        <dl className="space-y-1.5 text-sm">
          <div className="flex items-start justify-between gap-3">
            <dt className="text-muted-foreground">{t("hourlyTotal")}</dt>
            <dd className="text-end font-semibold text-brand-emphasis">
              {formatMoney(pricing.estimatedHourlyTotal) ?? "—"}
            </dd>
          </div>
          <div className="flex items-start justify-between gap-3">
            <dt className="text-muted-foreground">{t("monthly")}</dt>
            <dd className="text-end font-semibold text-brand-emphasis">
              {formatMoney(pricing.estimatedMonthlyTotal) ?? "—"}
            </dd>
          </div>
        </dl>
      </div>
    );
  }

  return (
    <div className={compact ? "space-y-2" : "space-y-3 rounded-md border border-gray-200 p-4 dark:border-gray-700"}>
      <EstimatedBillingTitle title={t("title")} lines={billingTooltipLines} />
      <dl className="space-y-2 text-sm">
        <CostRow
          label={t("gpu")}
          value={formatMoney(breakdown.gpuHourly)}
          suffix={t("perHour")}
        />
        <CostRow
          label={t("computeAddon")}
          value={formatMoney(breakdown.computeHourly)}
          suffix={t("perHour")}
        />
        <CostRow
          label={t("storage")}
          value={formatMoney(breakdown.storageHourly)}
          suffix={t("perHour")}
        />
        <CostRow
          label={t("network")}
          value={formatMoney(breakdown.networkHourly)}
          suffix={t("perHour")}
        />
        <CostRow
          label={t("hourlyTotal")}
          value={formatMoney(breakdown.totalHourly)}
          suffix={t("perHour")}
          emphasized
        />
        <CostRow
          label={t("monthly")}
          value={formatMoney(breakdown.totalMonthly)}
          hint={t("monthlyHint")}
          emphasized
        />
      </dl>
    </div>
  );
}

function EstimatedBillingTitle({ title, lines }: { title: string; lines: string[] }) {
  const uniqueLines = [...new Set(lines)];
  const ariaLabel = uniqueLines.join(" ");

  return (
    <div className="flex items-center gap-1.5">
      <p className="text-xs font-semibold tracking-wide text-gray-500 uppercase dark:text-gray-400">
        {title}
      </p>
      <Tooltip>
        <TooltipTrigger
          type="button"
          className="inline-flex size-6 shrink-0 items-center justify-center rounded-md text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
          aria-label={ariaLabel}
        >
          <InfoCircleIcon className="size-4" />
        </TooltipTrigger>
        <TooltipContent
          side="top"
          multiline
          className="max-w-xs space-y-1.5 sm:max-w-sm"
        >
          {uniqueLines.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </TooltipContent>
      </Tooltip>
    </div>
  );
}

function CostRow({
  label,
  value,
  suffix,
  hint,
  emphasized,
}: {
  label: string;
  value: string | null;
  suffix?: string;
  hint?: string;
  emphasized?: boolean;
}) {
  return (
    <div className="flex items-start justify-between gap-3">
      <dt className="text-muted-foreground">{label}</dt>
      <dd
        className={
          emphasized
            ? "text-end font-semibold text-brand-emphasis"
            : "text-end text-gray-800 dark:text-gray-200"
        }
      >
        {value ?? "—"}
        {value && suffix ? (
          <span className="font-normal text-muted-foreground"> {suffix}</span>
        ) : null}
        {!value ? (
          <span className="text-gray-400">{suffix ? "" : "Price unavailable"}</span>
        ) : null}
        {hint ? <p className="mt-0.5 text-xs font-normal text-gray-400">{hint}</p> : null}
      </dd>
    </div>
  );
}