"use client";

import DashboardPageHero from "@/components/common/dashboard-page-hero";
import { useTranslations } from "next-intl";
import { useAiDeploymentsStore } from "../deployments/hooks/use-ai-deployments-store";
import AiPageLoading from "../shared/ai-page-loading";
import BudgetTabContent from "./budget-tab-content";

export default function BudgetsPage() {
  const t = useTranslations("aiModels.budgets");
  const { hydrated } = useAiDeploymentsStore();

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
          { label: t("crumbs.budgets") },
        ]}
        title={t("title")}
        subtitle={t("subtitle")}
      />
      <BudgetTabContent />
    </div>
  );
}