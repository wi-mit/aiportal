"use client";

import { cn } from "@/utils";
import { useClientBillingCurrency } from "@/components/main/billing/hooks/use-client-billing-currency";
import { formatDemoZeroHourly } from "@/lib/demo-pricing";
import { useTranslations } from "next-intl";
import type { ModelComputePlan } from "../mock/types";

interface ComputePlanCardProps {
  plan: ModelComputePlan;
  selected: boolean;
  disabled?: boolean;
  onSelect: () => void;
}

export default function ComputePlanCard({
  plan,
  selected,
  disabled,
  onSelect,
}: ComputePlanCardProps) {
  const t = useTranslations("aiModels.deployments.wizard.compute");
  const currency = useClientBillingCurrency();

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onSelect}
      className={cn(
        "w-full rounded-md border p-4 text-start transition-colors",
        selected
          ? "border-brand-500 bg-brand-50/50 dark:border-brand-400 dark:bg-brand-500/10"
          : "border-gray-200 bg-white hover:border-brand-300 dark:border-gray-700 dark:bg-white/3",
        disabled && "cursor-not-allowed opacity-50",
      )}
    >
      <p className="font-semibold text-brand-emphasis">{plan.name}</p>
      <p className="mt-1 text-muted-foreground-xs">{t("planNotice")}</p>
      <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1 text-xs text-gray-600 dark:text-gray-300">
        <PlanRow dt={t("gpu")} dd={`${plan.gpuQuantity}× ${plan.gpuModel}`} />
        <PlanRow dt={t("vcpu")} dd={String(plan.vcpu)} />
        <PlanRow dt={t("ram")} dd={`${plan.ramGb} GB`} />
        <PlanRow dt={t("gpuMem")} dd={`${plan.gpuMemoryGb} GB`} />
        <PlanRow dt={t("engine")} dd={plan.inferenceEngine} />
        <PlanRow dt={t("price")} dd={formatDemoZeroHourly(currency)} />
      </dl>
    </button>
  );
}

function PlanRow({ dt, dd }: { dt: string; dd: string }) {
  return (
    <>
      <dt className="text-gray-500">{dt}</dt>
      <dd className="font-medium text-gray-800 dark:text-white/90">{dd}</dd>
    </>
  );
}
