"use client";

import DashboardPageHero from "@/components/common/dashboard-page-hero";
import SectionCard from "@/components/common/section-card";
import { appCompactPrimaryButtonClass } from "@/components/common/app-button-classes";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getComputeShape } from "@/components/main/compute/catalog/compute-shapes";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { useSearchParams } from "next/navigation";
import dynamic from "next/dynamic";
import { useTranslations } from "next-intl";
import { useTheme } from "@/context/theme-context";
import { BRAND_PRIMARY } from "@/lib/brand-colors";
import type { ApexOptions } from "apexcharts";
import { useCallback, useEffect, useMemo } from "react";
import { getNotebookEnvironment } from "../lib/catalog-adapters";
import { getMlSampleDataset } from "../lib/sample-datasets";
import { compartmentLabelForJob } from "../lib/migrate-job-record";
import { getMlJobArtifacts, getMlJobDemoLogs, getMlJobLossSeries } from "../lib/job-demo-data";
import MlJobEvaluatePanel from "./evaluate";
import { useMlJobsStore } from "../hooks/use-ml-jobs-store";
import MlJobStatusBadge from "../shared/ml-job-status-badge";
import type { MlJobRecord } from "../mock/types";

const ReactApexChart = dynamic(() => import("react-apexcharts"), { ssr: false });

const TAB_IDS = ["overview", "metrics", "logs", "artifacts", "playground", "activity"] as const;
type TabId = (typeof TAB_IDS)[number];

function parseTab(value: string | null): TabId {
  if (value === "evaluate") {
    return "playground";
  }
  if (value && TAB_IDS.includes(value as TabId)) {
    return value as TabId;
  }
  return "overview";
}

export default function MlJobDetails({ jobId }: { jobId: string }) {
  const t = useTranslations("mlService.details");
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { getJob, hydrated, stopJob } = useMlJobsStore();
  const tab = parseTab(searchParams.get("tab"));

  const job = hydrated ? getJob(jobId) : undefined;

  const navigateTab = useCallback(
    (next: TabId) => {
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

  useEffect(() => {
    if (searchParams.get("tab") === "evaluate") {
      navigateTab("playground");
    }
  }, [navigateTab, searchParams]);

  if (!hydrated) {
    return null;
  }

  if (!job) {
    return (
      <SectionCard title={t("notFoundTitle")} description={t("notFoundBody")}>
        <Link href="/infrastructure/ml-service" className={appCompactPrimaryButtonClass}>
          {t("backToList")}
        </Link>
      </SectionCard>
    );
  }

  const env = getNotebookEnvironment(job.config.environmentId);
  const shape = getComputeShape(job.config.shapeId);
  const dataset = getMlSampleDataset(
    job.config.trainingDatasetId ?? job.config.evaluationDatasetId ?? "",
  );

  return (
    <div className="pb-2">
      <DashboardPageHero
        breadcrumbLabel={job.name}
        crumbs={[
          { label: t("crumbs.home"), href: "/" },
          { label: t("crumbs.mlService"), href: "/infrastructure/ml-service" },
          { label: job.name },
        ]}
        title={job.name}
        subtitle={t("subtitle", {
          jobType: t(`jobTypes.${job.jobType}`),
          framework: env?.frameworkVersion ?? env?.name ?? "—",
        })}
        action={<MlJobStatusBadge status={job.status} />}
      />

      {job.status === "queued" || job.status === "preparing" || job.status === "running" ? (
        <div className="mb-4 flex flex-wrap gap-2">
          <button type="button" className={appCompactPrimaryButtonClass} onClick={() => stopJob(job.id)}>
            {t("actions.stop")}
          </button>
        </div>
      ) : null}

      <Tabs value={tab} onValueChange={(v) => navigateTab(v as TabId)} className="mt-2">
        <TabsList variant="line" className="mb-4 w-full min-w-0 flex-nowrap overflow-x-auto no-scrollbar">
          {TAB_IDS.map((id) => (
            <TabsTrigger key={id} value={id}>
              {t(`tabs.${id}`)}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="overview">
          <OverviewPanel job={job} envName={env?.name} shapeLabel={shape?.displayName} datasetName={dataset?.name} t={t} />
        </TabsContent>
        <TabsContent value="metrics">
          <MetricsPanel job={job} t={t} />
        </TabsContent>
        <TabsContent value="logs">
          <LogsPanel job={job} t={t} />
        </TabsContent>
        <TabsContent value="artifacts">
          <ArtifactsPanel job={job} t={t} />
        </TabsContent>
        <TabsContent value="playground">
          <MlJobEvaluatePanel job={job} onNavigateTab={navigateTab} />
        </TabsContent>
        <TabsContent value="activity">
          <ActivityPanel job={job} t={t} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function OverviewPanel({
  job,
  envName,
  shapeLabel,
  datasetName,
  t,
}: {
  job: MlJobRecord;
  envName?: string;
  shapeLabel?: string;
  datasetName?: string;
  t: ReturnType<typeof useTranslations>;
}) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <SectionCard title={t("overview.jobTitle")}>
        <dl className="space-y-2 text-sm">
          <Row label={t("overview.jobId")} value={job.id} />
          <Row label={t("overview.compartment")} value={compartmentLabelForJob(job)} />
          <Row label={t("overview.jobType")} value={t(`jobTypes.${job.jobType}`)} />
          <Row label={t("overview.created")} value={job.createdAt} />
        </dl>
      </SectionCard>
      <SectionCard title={t("overview.environmentTitle")}>
        <dl className="space-y-2 text-sm">
          <Row label={t("overview.framework")} value={envName ?? "—"} />
          <Row label={t("overview.entryCommand")} value={job.config.entryCommand} />
        </dl>
      </SectionCard>
      <SectionCard title={t("overview.computeTitle")}>
        <dl className="space-y-2 text-sm">
          <Row label={t("overview.shape")} value={shapeLabel ?? job.config.shapeId} />
          <Row label={t("overview.dataset")} value={datasetName ?? "—"} />
        </dl>
      </SectionCard>
    </div>
  );
}

function MetricsPanel({ job, t }: { job: MlJobRecord; t: ReturnType<typeof useTranslations> }) {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const series = useMemo(() => getMlJobLossSeries(job), [job]);
  const categories = useMemo(() => series.map((_, i) => String(i + 1)), [series]);

  const chartOptions: ApexOptions = useMemo(
    () => ({
      chart: {
        type: "line",
        fontFamily: "Poppins, sans-serif",
        toolbar: { show: false },
        zoom: { enabled: false },
        selection: { enabled: false },
        parentHeightOffset: 0,
      },
      colors: [BRAND_PRIMARY],
      stroke: { curve: "smooth", width: 2 },
      dataLabels: { enabled: false },
      grid: {
        borderColor: isDark ? "#344054" : "#E4E7EC",
        strokeDashArray: 4,
        xaxis: { lines: { show: false } },
      },
      xaxis: {
        categories,
        labels: {
          style: { colors: isDark ? "#98A2B3" : "#667085", fontSize: "11px" },
        },
        axisBorder: { show: false },
        axisTicks: { show: false },
      },
      yaxis: {
        labels: {
          style: { colors: isDark ? "#98A2B3" : "#667085", fontSize: "11px" },
        },
      },
      markers: { size: 0, hover: { size: 5 } },
      tooltip: { theme: isDark ? "dark" : "light" },
    }),
    [categories, isDark],
  );

  if (job.status === "queued") {
    return <p className="text-muted-foreground-sm">{t("metrics.pending")}</p>;
  }
  return (
    <SectionCard title={t("metrics.title")} description={t("metrics.disclaimer")}>
      <ReactApexChart
        type="line"
        height={280}
        series={[{ name: "Training loss", data: series }]}
        options={chartOptions}
      />
    </SectionCard>
  );
}

function LogsPanel({ job, t }: { job: MlJobRecord; t: ReturnType<typeof useTranslations> }) {
  const logs = getMlJobDemoLogs(job);
  return (
    <SectionCard title={t("logs.title")}>
      <ul className="space-y-2 font-mono text-xs">
        {logs.map((line, i) => (
          <li key={i} className="rounded-md bg-gray-50 p-2 dark:bg-gray-900">
            [{line.severity}] {line.timestamp} — {line.source}: {line.message}
          </li>
        ))}
      </ul>
    </SectionCard>
  );
}

function ArtifactsPanel({ job, t }: { job: MlJobRecord; t: ReturnType<typeof useTranslations> }) {
  const artifacts = getMlJobArtifacts(job);
  if (!artifacts.length) {
    return <p className="text-muted-foreground-sm">{t("artifacts.empty")}</p>;
  }
  return (
    <SectionCard title={t("artifacts.title")} description={t("artifacts.note")}>
      <ul className="divide-y divide-gray-200 dark:divide-gray-800">
        {artifacts.map((a) => (
          <li key={a.name} className="flex justify-between gap-2 py-3 text-sm">
            <span className="font-medium">{a.name}</span>
            <span className="text-muted-foreground-sm">{a.type} · {a.size}</span>
          </li>
        ))}
      </ul>
    </SectionCard>
  );
}

function ActivityPanel({ job, t }: { job: MlJobRecord; t: ReturnType<typeof useTranslations> }) {
  const events = job.activity.length
    ? job.activity
    : [{ id: "seed", timestamp: job.createdAt, type: "created", summary: t("activity.seedCreated") }];
  return (
    <SectionCard title={t("activity.title")}>
      <ul className="space-y-3 border-s-2 border-gray-200 ps-4 dark:border-gray-700">
        {events.map((e) => (
          <li key={e.id} className="text-sm">
            <p className="text-muted-foreground-xs">{e.timestamp}</p>
            <p className="font-medium">{e.summary}</p>
          </li>
        ))}
      </ul>
    </SectionCard>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-3">
      <dt className="text-muted-foreground-sm">{label}</dt>
      <dd className="max-w-[60%] text-end font-medium">{value}</dd>
    </div>
  );
}