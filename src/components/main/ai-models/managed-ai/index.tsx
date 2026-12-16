"use client";

import { appHeroPrimaryActionClass } from "@/components/common/app-button-classes";
import DashboardPageHero from "@/components/common/dashboard-page-hero";
import AiMetricCard from "@/components/main/ai-models/shared/ai-metric-card";
import AiPageLoading from "@/components/main/ai-models/shared/ai-page-loading";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Link, useRouter } from "@/i18n/navigation";
import { DatabaseIcon } from "@/icons";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import DataSourcesTable from "./data-sources/data-sources-table";
import EndpointsTable from "./deployments/endpoints-table";
import { useManagedAiStore } from "./hooks/use-managed-ai-store";
import { aggregateJourneyFlags } from "./lib/journey-state";
import ProfilingResultsTable from "./profiling/profiling-results-table";
import ManagedAiContinueCard from "./shared/managed-ai-continue-card";
import ManagedAiWorkflowStrip from "./shared/managed-ai-workflow-strip";
import WorkloadActionList from "./shared/workload-action-list";
import RepositoryList from "./workloads/repository-list";

const TABS = ["workloads", "dataSources", "deployments", "profiling", "reports", "optimize"] as const;
type TabValue = (typeof TABS)[number];

function isTabValue(value: string | null): value is TabValue {
  return value !== null && (TABS as readonly string[]).includes(value);
}

const TAB_HINT_KEYS: Record<TabValue, string> = {
  workloads: "workloads",
  dataSources: "dataSources",
  deployments: "deployments",
  profiling: "profiling",
  reports: "reports",
  optimize: "optimize",
};

const METRIC_TAB: Record<string, TabValue> = {
  workloads: "workloads",
  ingested: "workloads",
  deployments: "deployments",
  profiled: "profiling",
};

export default function ManagedAiPage() {
  const t = useTranslations("aiModels.managedAi");
  const tSidebar = useTranslations("sidebar.items");
  const router = useRouter();
  const searchParams = useSearchParams();
  const { hydrated, repositories, workloads, endpoints, profilingRuns } = useManagedAiStore();

  const requested = searchParams.get("tab");
  const tab: TabValue = isTabValue(requested) ? requested : "workloads";

  function setTab(next: TabValue) {
    router.replace(`/ai-models/managed-ai?tab=${next}`);
  }

  if (!hydrated) {
    return <AiPageLoading />;
  }

  const ingestedCount = workloads.filter((w) =>
    w.scenarios.some((s) => s.ingestion.status === "succeeded"),
  ).length;
  const runningEndpoints = endpoints.filter((endpoint) => endpoint.status === "running").length;

  const journey = aggregateJourneyFlags(workloads);

  return (
    <div className="pb-2">
      <DashboardPageHero
        breadcrumbLabel={t("breadcrumbLabel")}
        crumbs={[{ label: t("crumbs.home"), href: "/" }, { label: tSidebar("managedAi") }]}
        title={t("title")}
        subtitle={t("subtitle")}
        action={
          <Link href="/ai-models/managed-ai/scan" className={appHeroPrimaryActionClass}>
            <DatabaseIcon className="size-4" aria-hidden />
            {t("hub.scanRepository")}
          </Link>
        }
      />

      <div className="mt-6 space-y-4">
        <ManagedAiWorkflowStrip
          repositoryCount={repositories.length}
          workloadCount={workloads.length}
          hasIngested={journey.hasIngested}
          hasProfiled={journey.hasProfiled}
          hasDeployed={journey.hasDeployed}
        />
        <ManagedAiContinueCard
          workloads={workloads}
          hasRepositories={repositories.length > 0}
          endpoints={endpoints}
        />
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricLink
          label={t("stats.workloads")}
          value={t("stats.workloadsValue", { total: workloads.length, ingested: ingestedCount })}
          tabKey="workloads"
          onNavigate={setTab}
        />
        <MetricLink
          label={t("stats.ingested")}
          value={String(ingestedCount)}
          tabKey="workloads"
          onNavigate={setTab}
        />
        <MetricLink
          label={t("stats.deployments")}
          value={String(runningEndpoints)}
          tabKey="deployments"
          onNavigate={setTab}
        />
        <MetricLink
          label={t("stats.profiled")}
          value={String(profilingRuns.length)}
          tabKey="profiling"
          onNavigate={setTab}
        />
      </div>

      <Tabs value={tab} onValueChange={(value) => setTab(value as TabValue)} className="mt-6">
        <TabsList
          variant="line"
          className="w-full flex-nowrap justify-start gap-0 overflow-x-auto overflow-y-hidden no-scrollbar sm:flex-wrap sm:overflow-visible"
        >
          {TABS.map((value) => (
            <TabsTrigger key={value} value={value}>
              {t(`tabs.${value}`)}
            </TabsTrigger>
          ))}
        </TabsList>
        <p className="mt-2 text-muted-foreground-xs">{t(`tabsHint.${TAB_HINT_KEYS[tab]}`)}</p>
        <TabsContent value="workloads" className="pt-4">
          <RepositoryList />
        </TabsContent>
        <TabsContent value="dataSources" className="pt-4">
          <DataSourcesTable />
        </TabsContent>
        <TabsContent value="deployments" className="pt-4">
          <EndpointsTable />
        </TabsContent>
        <TabsContent value="profiling" className="pt-4">
          <ProfilingResultsTable />
        </TabsContent>
        <TabsContent value="reports" className="pt-4">
          <WorkloadActionList kind="reports" />
        </TabsContent>
        <TabsContent value="optimize" className="pt-4">
          <WorkloadActionList kind="optimize" />
        </TabsContent>
      </Tabs>

      <p className="mt-6 text-muted-foreground-xs">{t("serviceNote")}</p>
    </div>
  );
}

function MetricLink({
  label,
  value,
  tabKey,
  onNavigate,
}: {
  label: string;
  value: string;
  tabKey: string;
  onNavigate: (tab: TabValue) => void;
}) {
  const target = METRIC_TAB[tabKey] ?? "workloads";
  return (
    <button
      type="button"
      className="text-start transition-opacity hover:opacity-90"
      onClick={() => onNavigate(target)}
    >
      <AiMetricCard label={label} value={value} />
    </button>
  );
}