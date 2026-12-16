"use client";

import DashboardPageHero from "@/components/common/dashboard-page-hero";
import { buttonVariants } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { cn } from "@/utils";
import AiPageLoading from "../../shared/ai-page-loading";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useCallback, useState } from "react";
import { getModelById } from "../../mock/catalog";
import { formatDeploymentModelVersion } from "../lib/format-deployment-model-version";
import { useAiDeploymentsStore } from "../hooks/use-ai-deployments-store";
import DeploymentStatusBadge from "../shared/deployment-status-badge";
import DeploymentActionToolbar from "./deployment-action-toolbar";
import DeploymentActivityTab from "./tabs/activity-tab";
import DeploymentApiAccessTab from "./tabs/api-access-tab";
import DeploymentMonitoringTab from "./tabs/monitoring-tab";
import DeploymentOverviewTab from "./tabs/overview-tab";
import DeploymentTestModelTab from "./tabs/test-model-tab";
import {
  DEPLOYMENT_DETAILS_TABS,
  parseDeploymentDetailsTab,
  type DeploymentDetailsTab,
} from "./types";
import { Button } from "@/components/ui/button";

export default function DeploymentDetailsPage({ deploymentId }: { deploymentId: string }) {
  const t = useTranslations("aiModels.deployments.details");
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { getDeployment, getEndpointForDeployment, hydrated } = useAiDeploymentsStore();
  const showCreatedBanner = searchParams.get("created") === "1";
  const tab = parseDeploymentDetailsTab(searchParams.get("tab"));
  const deployment = getDeployment(deploymentId);
  const endpoint = getEndpointForDeployment(deploymentId);
  const [createdDismissed, setCreatedDismissed] = useState(false);

  const navigateTab = useCallback(
    (next: DeploymentDetailsTab) => {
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
    return <AiPageLoading />;
  }

  if (!deployment) {
    return (
      <div className="rounded-md border border-dashed border-gray-300 p-10 text-center dark:border-gray-700">
        <p className="text-sm text-gray-600 dark:text-gray-300">{t("notFound")}</p>
        <Link href="/ai-models/deployments" className={cn(buttonVariants(), "mt-4 inline-flex")}>
          {t("backToList")}
        </Link>
      </div>
    );
  }

  const model = getModelById(deployment.modelId);

  return (
    <div className="pb-2">
      <DashboardPageHero
        breadcrumbLabel={t("breadcrumbLabel")}
        crumbs={[
          { label: t("crumbs.home"), href: "/" },
          { label: t("crumbs.modelService"), href: "/ai-models/deployments" },
          { label: t("crumbs.deployments"), href: "/ai-models/deployments" },
          { label: deployment.displayName ?? deployment.name },
        ]}
        title={deployment.displayName ?? deployment.name}
        subtitle={`${model?.name ?? deployment.modelId} · ${formatDeploymentModelVersion(deployment.modelVersion)}`}
        action={<DeploymentStatusBadge status={deployment.status} />}
      />

      {showCreatedBanner && !createdDismissed ? (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-md border border-brand-cyan-200 bg-brand-cyan-50 px-4 py-3 text-sm text-gray-800 dark:border-brand-cyan-500/30 dark:bg-brand-cyan-500/10 dark:text-white/90">
          <p>{t("createdSuccess")}</p>
          <Button type="button" variant="ghost" size="sm" onClick={() => setCreatedDismissed(true)}>
            {t("dismissCreatedBanner")}
          </Button>
        </div>
      ) : null}

      <DeploymentActionToolbar
        deployment={deployment}
        endpoint={endpoint}
        activeTab={tab}
        onNavigateTab={navigateTab}
        copyToastTitle={t("copyEndpointToast")}
      >
        {(actions) => (
          <Tabs
            value={tab}
            onValueChange={(value) => {
              if (DEPLOYMENT_DETAILS_TABS.includes(value as DeploymentDetailsTab)) {
                navigateTab(value as DeploymentDetailsTab);
              }
            }}
          >
            <div className="mb-4 flex flex-col gap-3 border-b border-gray-200 xl:flex-row xl:items-end xl:justify-between xl:gap-4 dark:border-gray-800">
              <TabsList
                variant="line"
                className="no-scrollbar mb-0 max-w-full min-w-0 flex-1 justify-start overflow-x-auto overflow-y-hidden border-b-0 pb-0 sm:w-auto"
              >
                <TabsTrigger value="overview">{t("tabs.overview")}</TabsTrigger>
                <TabsTrigger value="playground">{t("tabs.playground")}</TabsTrigger>
                <TabsTrigger value="api-access">{t("tabs.apiAccess")}</TabsTrigger>
                <TabsTrigger value="monitoring">{t("tabs.monitoring")}</TabsTrigger>
                <TabsTrigger value="activity">{t("tabs.activity")}</TabsTrigger>
              </TabsList>
              <div className="flex w-full shrink-0 flex-wrap items-center justify-end gap-2 xl:w-auto">
                {actions}
              </div>
            </div>

            <TabsContent value="overview">
              <DeploymentOverviewTab
                deployment={deployment}
                endpoint={endpoint}
                onNavigateTab={navigateTab}
              />
            </TabsContent>
            <TabsContent value="playground">
              <DeploymentTestModelTab deployment={deployment} onNavigateTab={navigateTab} />
            </TabsContent>
            <TabsContent value="api-access">
              <DeploymentApiAccessTab deployment={deployment} endpoint={endpoint} />
            </TabsContent>
            <TabsContent value="monitoring">
              <DeploymentMonitoringTab deployment={deployment} />
            </TabsContent>
            <TabsContent value="activity">
              <DeploymentActivityTab deployment={deployment} />
            </TabsContent>
          </Tabs>
        )}
      </DeploymentActionToolbar>
    </div>
  );
}