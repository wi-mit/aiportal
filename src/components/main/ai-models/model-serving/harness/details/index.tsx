"use client";

import DashboardPageHero from "@/components/common/dashboard-page-hero";
import SectionCard from "@/components/common/section-card";
import {
  appBrandOutlineButtonClass,
  appHeroPrimaryActionClass,
  appPrimaryButtonClass,
} from "@/components/common/app-button-classes";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { HARNESS_CATALOG } from "@/components/main/paas-journeys/mock/harness-catalog";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useCallback } from "react";
import { useHarnessDeploymentsStore } from "../hooks/use-harness-deployments-store";
import HarnessStatusBadge from "../shared/harness-status-badge";
import HarnessModelsTab from "./harness-models-tab";
import HarnessOverviewTab from "./harness-overview-tab";
import HarnessApiAccessTab from "./tabs/harness-api-access-tab";
import HarnessActivityTab from "./tabs/harness-activity-tab";
import HarnessMonitoringTab from "./tabs/harness-monitoring-tab";
import HarnessPlaygroundTab from "./tabs/harness-playground-tab";
import {
  HARNESS_DETAILS_TABS,
  parseHarnessDetailsTab,
  type HarnessDetailsTab,
} from "./types";

export default function HarnessDetails({ deploymentId }: { deploymentId: string }) {
  const t = useTranslations("aiModels.modelServing.harness.details");
  const tTypes = useTranslations("aiModels.modelServing.harness.types");
  const tHub = useTranslations("aiModels.modelServing.hub");
  const tCommon = useTranslations("common");
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const tab = parseHarnessDetailsTab(searchParams.get("tab"));
  const { hydrated, getDeployment } = useHarnessDeploymentsStore();
  const record = hydrated ? getDeployment(deploymentId) : undefined;

  const navigateTab = useCallback(
    (next: HarnessDetailsTab) => {
      const params = new URLSearchParams(searchParams.toString());
      if (next === "overview") {
        params.delete("tab");
      } else {
        params.set("tab", next);
      }
      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname);
    },
    [pathname, router, searchParams],
  );

  if (!hydrated) {
    return (
      <div className="p-8 text-center text-sm text-muted-foreground-sm">{t("loading")}</div>
    );
  }

  if (!record) {
    return (
      <SectionCard title={t("notFound")}>
        <Link href="/ai-models/agentic-harness" className={`${appPrimaryButtonClass} mt-4 inline-flex`}>
          {t("backToListing")}
        </Link>
      </SectionCard>
    );
  }

  const harness = HARNESS_CATALOG.find((h) => h.id === record.harnessId);
  const harnessLabel = harness ? tTypes(harness.nameKey) : record.harnessId;

  return (
    <div className="pb-8">
      <DashboardPageHero
        breadcrumbLabel={record.name}
        title={record.name}
        subtitle={harnessLabel}
        crumbs={[
          { label: tCommon("home"), href: "/" },
          { label: tHub("crumbs.modelAsService") },
          { label: tHub("title"), href: "/ai-models/agentic-harness" },
          { label: record.name },
        ]}
        action={<HarnessStatusBadge status={record.status} />}
      />

      <div className="mb-4 flex flex-wrap gap-2">
        <Button
          type="button"
          variant="brand"
          className={appHeroPrimaryActionClass}
          onClick={() => navigateTab("playground")}
        >
          {t("actions.openPlayground")}
        </Button>
        <Button
          type="button"
          variant="outline"
          className={appBrandOutlineButtonClass}
          onClick={() => navigateTab("api-access")}
        >
          {t("actions.apiAccess")}
        </Button>
      </div>

      {record.status === "provisioning" ? (
        <div className="mb-4 flex flex-wrap items-center gap-3 rounded-md border border-brand-200 bg-brand-50 px-4 py-3 text-sm dark:border-brand-500/30 dark:bg-brand-500/10">
          <span>{t("provisioningBanner")}</span>
          <Link
            href={`/ai-models/agentic-harness/${deploymentId}/provisioning`}
            className={appBrandOutlineButtonClass}
          >
            {t("viewProvisioning")}
          </Link>
        </div>
      ) : null}

      <Tabs
        value={tab}
        onValueChange={(value) => {
          if (HARNESS_DETAILS_TABS.includes(value as HarnessDetailsTab)) {
            navigateTab(value as HarnessDetailsTab);
          }
        }}
      >
        <TabsList variant="line" className="mb-4 flex flex-wrap">
          <TabsTrigger value="overview">{t("tabs.overview")}</TabsTrigger>
          <TabsTrigger value="models">{t("tabs.models")}</TabsTrigger>
          <TabsTrigger value="playground">{t("tabs.playground")}</TabsTrigger>
          <TabsTrigger value="api-access">{t("tabs.apiAccess")}</TabsTrigger>
          <TabsTrigger value="monitoring">{t("tabs.monitoring")}</TabsTrigger>
          <TabsTrigger value="activity">{t("tabs.activity")}</TabsTrigger>
        </TabsList>
        <TabsContent value="overview">
          <HarnessOverviewTab record={record} />
        </TabsContent>
        <TabsContent value="models">
          <HarnessModelsTab record={record} />
        </TabsContent>
        <TabsContent value="playground">
          <HarnessPlaygroundTab
            record={record}
            onNavigateApiAccess={() => navigateTab("api-access")}
          />
        </TabsContent>
        <TabsContent value="api-access">
          <HarnessApiAccessTab
            record={record}
            onNavigatePlayground={() => navigateTab("playground")}
          />
        </TabsContent>
        <TabsContent value="monitoring">
          <HarnessMonitoringTab record={record} />
        </TabsContent>
        <TabsContent value="activity">
          <HarnessActivityTab record={record} />
        </TabsContent>
      </Tabs>
    </div>
  );
}