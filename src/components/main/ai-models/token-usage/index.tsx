"use client";

import { appWizardMetaBadgeProps } from "@/components/common/app-badge-classes";
import DashboardPageHero from "@/components/common/dashboard-page-hero";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import BillingCurrencyIcon from "@/components/common/billing-currency-icon";
import { useClientBillingCurrency } from "@/components/main/billing/hooks/use-client-billing-currency";
import {
  BanknoteUndoIcon,
  BarChartIcon,
  LayerIcon,
} from "@/icons";
import { useRouter } from "@/i18n/navigation";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { useAiDeploymentsStore } from "../deployments/hooks/use-ai-deployments-store";
import AiPageLoading from "../shared/ai-page-loading";
import OverviewTab from "./tabs/overview-tab";
import UsageMetricsTab from "./tabs/usage-metrics-tab";
import ModelAnalyticsTab from "./tabs/model-analytics-tab";
import TokenUsageBudgetTab from "./tabs/budget-tab";
import TokenUsageToolbar from "./token-usage-toolbar";
import TokenUsageFiltersSheet from "./token-usage-filters-sheet";
import {
  buildTokenUsageSnapshot,
  filterDeployments,
  type TokenUsageFilters,
  type TokenUsageRange,
  type TokenUsageTab,
} from "./token-usage-data";

const TAB_KEYS: TokenUsageTab[] = ["overview", "metrics", "models", "budget"];

function isTokenUsageTab(v: string | null): v is TokenUsageTab {
  return v !== null && TAB_KEYS.includes(v as TokenUsageTab);
}

export default function TokenUsagePage() {
  const t = useTranslations("aiModels.tokenUsage");
  const currency = useClientBillingCurrency();
  const router = useRouter();
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab");
  const activeTab: TokenUsageTab = isTokenUsageTab(tabParam) ? tabParam : "overview";

  const { deployments, budget, hydrated } = useAiDeploymentsStore();
  const [range, setRange] = useState<TokenUsageRange>("7d");
  const [filters, setFilters] = useState<TokenUsageFilters>({ runningOnly: false });
  const [filtersOpen, setFiltersOpen] = useState(false);

  const filteredDeployments = useMemo(
    () => filterDeployments(deployments, filters),
    [deployments, filters],
  );

  const snapshot = useMemo(
    () => buildTokenUsageSnapshot(filteredDeployments, budget, range),
    [filteredDeployments, budget, range],
  );

  const rangeLabel = t(`toolbar.ranges.${range}`);
  const activeFilterCount = filters.runningOnly ? 1 : 0;

  function setTab(tab: TokenUsageTab) {
    router.replace(`/ai-models/usage?tab=${tab}`);
  }

  if (!hydrated) {
    return <AiPageLoading />;
  }

  return (
    <div className="pb-2">
      <DashboardPageHero
        breadcrumbLabel={t("breadcrumbLabel")}
        crumbs={[
          { label: t("crumbs.home"), href: "/" },
          { label: t("crumbs.catalog"), href: "/ai-models" },
          { label: t("crumbs.usage") },
        ]}
        title={t("title")}
        subtitle={t("subtitle")}
        action={<Badge {...appWizardMetaBadgeProps}>{t("previewBadge")}</Badge>}
      />

      <Tabs
        value={activeTab}
        onValueChange={(v) => v && setTab(v as TokenUsageTab)}
        className="gap-5"
      >
        <div className="flex flex-col gap-3">
          <TabsList
            variant="line"
            className="w-full min-w-0 flex-nowrap justify-start overflow-x-auto overflow-y-hidden no-scrollbar xl:w-auto"
          >
            <TabsTrigger value="overview" className="gap-1.5">
              <BillingCurrencyIcon currency={currency} className="size-4" aria-hidden />
              {t("tabs.overview")}
            </TabsTrigger>
            <TabsTrigger value="metrics" className="gap-1.5">
              <BarChartIcon className="size-4" aria-hidden />
              {t("tabs.metrics")}
            </TabsTrigger>
            <TabsTrigger value="models" className="gap-1.5">
              <LayerIcon className="size-4" aria-hidden />
              {t("tabs.models")}
            </TabsTrigger>
            <TabsTrigger value="budget" className="gap-1.5">
              <BanknoteUndoIcon className="size-4" aria-hidden />
              {t("tabs.budget")}
            </TabsTrigger>
          </TabsList>

          <TokenUsageToolbar
            range={range}
            onRangeChange={setRange}
            onOpenFilters={() => setFiltersOpen(true)}
            activeFilterCount={activeFilterCount}
          />
        </div>

        <TabsContent value="overview">
          <OverviewTab snapshot={snapshot} rangeLabel={rangeLabel} />
        </TabsContent>
        <TabsContent value="metrics">
          <UsageMetricsTab snapshot={snapshot} rangeLabel={rangeLabel} />
        </TabsContent>
        <TabsContent value="models">
          <ModelAnalyticsTab snapshot={snapshot} />
        </TabsContent>
        <TabsContent value="budget">
          <TokenUsageBudgetTab />
        </TabsContent>
      </Tabs>

      <TokenUsageFiltersSheet
        open={filtersOpen}
        onOpenChange={setFiltersOpen}
        filters={filters}
        onChange={setFilters}
      />
    </div>
  );
}