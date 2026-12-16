"use client";

import LoadPercentBar from "@/components/common/load-percent-bar";
import SectionCard from "@/components/common/section-card";
import KeyValueRowList from "@/components/common/key-value-row-list";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/utils";
import { useFormatter, useTranslations } from "next-intl";
import { useState } from "react";
import { useAiDeploymentsStore } from "../deployments/hooks/use-ai-deployments-store";
import AiDemoNoticeBanner from "../shared/ai-demo-notice-banner";
import { useClientBillingCurrency } from "@/components/main/billing/hooks/use-client-billing-currency";
import { formatUsdDemoAmount } from "@/components/main/billing/lib/money";
import AiMetricCard from "../shared/ai-metric-card";
import TokenQuotasSection from "./token-quotas-section";

interface BudgetTabContentProps {
  className?: string;
  showDemoBanner?: boolean;
}

export default function BudgetTabContent({
  className,
  showDemoBanner = true,
}: BudgetTabContentProps) {
  const t = useTranslations("aiModels.budgets");
  const format = useFormatter();
  const currency = useClientBillingCurrency();
  const { budget, updateBudget } = useAiDeploymentsStore();
  const [amount, setAmount] = useState(budget.monthlyBudgetUsd);

  const utilization =
    budget.monthlyBudgetUsd > 0
      ? Math.min(
          100,
          Math.round((budget.currentSpendUsd / budget.monthlyBudgetUsd) * 100),
        )
      : 0;
  const remaining = Math.max(0, budget.monthlyBudgetUsd - budget.currentSpendUsd);
  const periodEnd = new Date(budget.periodEnd);
  const now = new Date();
  const nextReset =
    periodEnd.getTime() > now.getTime()
      ? periodEnd
      : new Date(now.getFullYear(), now.getMonth() + 1, 0);

  return (
    <div className={cn("space-y-6", className)}>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <AiMetricCard
          label={t("monthlyBudget")}
          value={formatUsdDemoAmount(budget.monthlyBudgetUsd, currency)}
        />
        <AiMetricCard
          label={t("currentSpend")}
          value={formatUsdDemoAmount(budget.currentSpendUsd, currency)}
        />
        <AiMetricCard
          label={t("remaining")}
          value={formatUsdDemoAmount(remaining, currency)}
        />
        <AiMetricCard label={t("utilization")} value={`${utilization}%`} />
      </div>

      <SectionCard title={t("progress")}>
        <LoadPercentBar value={utilization} />
        {showDemoBanner ? (
          <AiDemoNoticeBanner className="mb-0 mt-4">{t("serviceNotice")}</AiDemoNoticeBanner>
        ) : null}
      </SectionCard>

      <div className="grid gap-6 lg:grid-cols-2">
        <SectionCard title={t("detailsTitle")}>
          <KeyValueRowList
            rows={[
              { label: t("period"), value: t("monthly") },
              {
                label: t("enforcement"),
                value: budget.enforcement === "hard-limit" ? t("hardLimit") : t("alertOnly"),
              },
              {
                label: t("reset"),
                value: format.dateTime(nextReset, { dateStyle: "medium" }),
              },
            ]}
          />
          <div className="mt-4 space-y-2 text-sm text-gray-700 dark:text-gray-300">
            <label className="flex items-center gap-2">
              <Checkbox
                checked={budget.alertAt50}
                onCheckedChange={(v) => updateBudget({ alertAt50: Boolean(v) })}
              />
              50%
            </label>
            <label className="flex items-center gap-2">
              <Checkbox
                checked={budget.alertAt80}
                onCheckedChange={(v) => updateBudget({ alertAt80: Boolean(v) })}
              />
              80%
            </label>
            <label className="flex items-center gap-2">
              <Checkbox
                checked={budget.alertAt100}
                onCheckedChange={(v) => updateBudget({ alertAt100: Boolean(v) })}
              />
              100%
            </label>
          </div>
        </SectionCard>

        <SectionCard title={t("editTitle")}>
          <Input
            type="number"
            value={amount}
            onChange={(e) => setAmount(Number(e.target.value))}
          />
          <div className="mt-3">
            <Select
              items={[
                { value: "alert-only", label: t("alertOnly") },
                { value: "hard-limit", label: t("hardLimit") },
              ]}
              value={budget.enforcement}
              onValueChange={(v) =>
                v && updateBudget({ enforcement: v as typeof budget.enforcement })
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="alert-only">{t("alertOnly")}</SelectItem>
                <SelectItem value="hard-limit">{t("hardLimit")}</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button
            type="button"
            className="mt-4"
            onClick={() => updateBudget({ monthlyBudgetUsd: amount })}
          >
            {t("saveBudget")}
          </Button>
          {budget.enforcement === "hard-limit" ? (
            <AiDemoNoticeBanner className="mb-0 mt-4">
              {t("hardLimitNote")}
            </AiDemoNoticeBanner>
          ) : null}
        </SectionCard>
      </div>

      <TokenQuotasSection />
    </div>
  );
}