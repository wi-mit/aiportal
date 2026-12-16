"use client";

import SectionCard from "@/components/common/section-card";
import { useClientBillingCurrency } from "@/components/main/billing/hooks/use-client-billing-currency";
import { formatUsdDemoAmount } from "@/components/main/billing/lib/money";
import { useTranslations } from "next-intl";

interface BudgetUtilizationWidgetProps {
  spendUsd: number;
  limitUsd: number;
}

export default function BudgetUtilizationWidget({
  spendUsd,
  limitUsd,
}: BudgetUtilizationWidgetProps) {
  const t = useTranslations("aiModels.overview");
  const currency = useClientBillingCurrency();
  const percent = Math.min(
    100,
    limitUsd > 0 ? Math.round((spendUsd / limitUsd) * 100) : 0,
  );
  const remaining = Math.max(0, limitUsd - spendUsd);

  return (
    <SectionCard
      title={t("widgets.budgetUtilization")}
      compact
      headerAside={
        <span className="kpi-value-duco text-2xl leading-none text-brand-emphasis">
          {percent}%
        </span>
      }
    >
      <div className="space-y-0.5">
        <p className="kpi-value-duco text-3xl text-brand-emphasis">
          {formatUsdDemoAmount(spendUsd, currency)}
        </p>
        <p className="text-sm font-normal text-muted-foreground">
          {t("budgetSpentCaption", {
            limit: formatUsdDemoAmount(limitUsd, currency),
          })}
        </p>
      </div>

      <div
        className="mt-5 h-2.5 w-full overflow-hidden rounded-full bg-brand-50 dark:bg-brand-500/15"
        role="presentation"
      >
        <div
          className="h-full rounded-full bg-brand-500 transition-[width] duration-300 dark:bg-brand-400"
          style={{ width: `${percent}%` }}
        />
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-muted-foreground-xs">
        <span>{t("budgetSpentFooter")}</span>
        <span className="tabular-nums text-gray-600 dark:text-gray-300">
          {t("budgetRemaining", { amount: formatUsdDemoAmount(remaining, currency) })}
        </span>
      </div>
    </SectionCard>
  );
}