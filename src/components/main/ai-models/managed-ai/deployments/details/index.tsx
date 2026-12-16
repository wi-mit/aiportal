"use client";

import DashboardPageHero from "@/components/common/dashboard-page-hero";
import { buttonVariants } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import AiPageLoading from "@/components/main/ai-models/shared/ai-page-loading";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useCallback } from "react";
import { useManagedAiStore } from "../../hooks/use-managed-ai-store";
import { getCompartmentLabel } from "@/components/main/compute/lib/compartments";
import { EndpointStatusBadge } from "../../shared/status-badges";
import EndpointActionToolbar from "./endpoint-action-toolbar";
import ManagedAiEndpointActivityTab from "./tabs/activity-tab";
import ManagedAiEndpointApiAccessTab from "./tabs/api-access-tab";
import ManagedAiEndpointMonitoringTab from "./tabs/monitoring-tab";
import ManagedAiEndpointOverviewTab from "./tabs/overview-tab";
import ManagedAiEndpointPlaygroundTab from "./tabs/playground-tab";
import ManagedAiEndpointReportsTab from "./tabs/reports-tab";
import {
  MANAGED_AI_ENDPOINT_TABS,
  parseManagedAiEndpointTab,
  type ManagedAiEndpointDetailsTab,
} from "./types";

export default function ManagedAiEndpointDetailsPage({ endpointId }: { endpointId: string }) {
  const t = useTranslations("aiModels.managedAi.endpointDetail");
  const tCrumb = useTranslations("aiModels.managedAi");
  const tSidebar = useTranslations("sidebar.items");
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { hydrated, getEndpoint, getWorkload, getRepository } = useManagedAiStore();

  const tab = parseManagedAiEndpointTab(searchParams.get("tab"));
  const endpoint = getEndpoint(endpointId);
  const workload = endpoint ? getWorkload(endpoint.workloadId) : undefined;
  const repository = workload ? getRepository(workload.repositoryId) : undefined;

  const navigateTab = useCallback(
    (next: ManagedAiEndpointDetailsTab) => {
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

  if (!endpoint || !workload) {
    return (
      <div className="rounded-md border border-dashed border-gray-300 p-10 text-center dark:border-gray-700">
        <p className="text-sm text-gray-600 dark:text-gray-300">{t("notFound")}</p>
        <Link
          href="/ai-models/managed-ai?tab=deployments"
          className={cn(buttonVariants(), "mt-4 inline-flex")}
        >
          {t("backToList")}
        </Link>
      </div>
    );
  }

  const subtitle = `${workload.name} · ${endpoint.scenarioName} · ${getCompartmentLabel(endpoint.compartmentId)}`;

  return (
    <div className="pb-2">
      <DashboardPageHero
        breadcrumbLabel={endpoint.name}
        crumbs={[
          { label: tCrumb("crumbs.home"), href: "/" },
          { label: tSidebar("managedAi"), href: "/ai-models/managed-ai" },
          {
            label: tCrumb("tabs.deployments"),
            href: "/ai-models/managed-ai?tab=deployments",
          },
          { label: endpoint.name },
        ]}
        title={endpoint.name}
        subtitle={subtitle}
        action={<EndpointStatusBadge status={endpoint.status} />}
      />

      <EndpointActionToolbar
        endpoint={endpoint}
        activeTab={tab}
        onNavigateTab={navigateTab}
      />

      <Tabs value={tab} onValueChange={(value) => navigateTab(value as ManagedAiEndpointDetailsTab)}>
        <TabsList
          variant="line"
          className="w-full flex-nowrap justify-start gap-0 overflow-x-auto overflow-y-hidden no-scrollbar sm:flex-wrap sm:overflow-visible"
        >
          {MANAGED_AI_ENDPOINT_TABS.map((value) => (
            <TabsTrigger key={value} value={value}>
              {t(`tabs.${value}`)}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="overview" className="pt-4">
          <ManagedAiEndpointOverviewTab
            endpoint={endpoint}
            workload={workload}
            repository={repository}
            onNavigateTab={navigateTab}
          />
        </TabsContent>
        <TabsContent value="playground" className="pt-4">
          <ManagedAiEndpointPlaygroundTab
            endpoint={endpoint}
            workload={workload}
            onNavigateTab={navigateTab}
          />
        </TabsContent>
        <TabsContent value="api-access" className="pt-4">
          <ManagedAiEndpointApiAccessTab endpoint={endpoint} />
        </TabsContent>
        <TabsContent value="monitoring" className="pt-4">
          <ManagedAiEndpointMonitoringTab endpoint={endpoint} />
        </TabsContent>
        <TabsContent value="reports" className="pt-4">
          <ManagedAiEndpointReportsTab endpoint={endpoint} />
        </TabsContent>
        <TabsContent value="activity" className="pt-4">
          <ManagedAiEndpointActivityTab endpoint={endpoint} />
        </TabsContent>
      </Tabs>
    </div>
  );
}