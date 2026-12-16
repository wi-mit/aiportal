"use client";

import { appPrimaryButtonClass } from "@/components/common/app-button-classes";
import ComponentCard from "@/components/common/component-card";
import DashboardPageHero from "@/components/common/dashboard-page-hero";
import KeyValueRow from "@/components/common/key-value-row";
import {
  listingTableBodyCellClass,
  listingTableHeaderCellClass,
} from "@/components/common/listing/listing-classes";
import ListingTableHeaderRow from "@/components/common/listing/listing-table-header-row";
import ListingTableShell from "@/components/common/listing/listing-table-shell";
import AiMetricCard from "@/components/main/ai-models/shared/ai-metric-card";
import AiPageLoading from "@/components/main/ai-models/shared/ai-page-loading";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { useManagedAiStore } from "../../hooks/use-managed-ai-store";
import ManagedAiArtifactWayfinding from "../../shared/managed-ai-artifact-wayfinding";
import { buildProfilingDetails, type DistributionRow } from "../../lib/profiling-details";
import { MetricResultBadge, useFormatDateTime, VerdictBadge } from "../../shared/status-badges";

const headerCell = listingTableHeaderCellClass;
const cell = listingTableBodyCellClass;

function DistributionTable({ title, rows }: { title: string; rows: DistributionRow[] }) {
  const t = useTranslations("aiModels.managedAi.profilingDetail");
  return (
    <ComponentCard title={title}>
      <ListingTableShell>
        <Table>
          <ListingTableHeaderRow>
            <TableCell isHeader className={headerCell}>
              {t("percentile")}
            </TableCell>
            <TableCell isHeader className={headerCell}>
              {t("valueMs")}
            </TableCell>
          </ListingTableHeaderRow>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row.label}>
                <TableCell className={cell}>{row.label}</TableCell>
                <TableCell className={cell}>{row.value}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </ListingTableShell>
    </ComponentCard>
  );
}

export default function ManagedAiProfilingDetails({ runId }: { runId: string }) {
  const t = useTranslations("aiModels.managedAi.profilingDetail");
  const tMetric = useTranslations("aiModels.managedAi.profilingDetail.metrics");
  const tCrumb = useTranslations("aiModels.managedAi");
  const tSidebar = useTranslations("sidebar.items");
  const formatDate = useFormatDateTime();
  const { hydrated, getProfilingRun, getWorkload } = useManagedAiStore();

  const run = getProfilingRun(runId);
  const workload = run ? getWorkload(run.workloadId) : undefined;
  const details = run ? buildProfilingDetails(run) : null;

  if (!hydrated) {
    return <AiPageLoading />;
  }

  if (!run || !details) {
    return (
      <div className="rounded-md border border-dashed border-gray-300 p-10 text-center dark:border-gray-700">
        <p className="text-muted-foreground-sm">{t("notFound")}</p>
        <Link
          href="/ai-models/managed-ai?tab=profiling"
          className={`${appPrimaryButtonClass} mt-4 inline-flex`}
        >
          {t("backToList")}
        </Link>
      </div>
    );
  }

  const deployed = workload?.scenarios.some((s) => s.deployment.status === "succeeded");
  const passedForecast = details.forecastRows.filter((row) => row.result === "pass").length;
  const advisoryFailures = details.slaRows.filter((row) => row.advisory && row.result === "fail");

  return (
    <div className="space-y-6 pb-2">
      <DashboardPageHero
        breadcrumbLabel={run.id}
        crumbs={[
          { label: tCrumb("crumbs.home"), href: "/" },
          { label: tSidebar("managedAi"), href: "/ai-models/managed-ai" },
          {
            label: tCrumb("tabs.workloads"),
            href: "/ai-models/managed-ai?tab=workloads",
          },
          ...(workload
            ? [
                {
                  label: workload.name,
                  href: `/ai-models/managed-ai/workloads/${workload.id}`,
                },
              ]
            : []),
          { label: t("crumb"), href: "/ai-models/managed-ai?tab=profiling" },
          { label: run.id },
        ]}
        title={t("title", { workload: run.workloadName })}
        subtitle={t("subtitle", { scenario: run.scenarioName })}
        action={<VerdictBadge verdict={run.verdict} />}
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <AiMetricCard label={t("stats.requests")} value={String(run.totalRequests)} />
        <AiMetricCard label={t("stats.concurrency")} value={String(run.concurrency)} />
        <AiMetricCard
          label={t("stats.traces")}
          value={`${details.traces.finished}/${details.traces.total}`}
        />
        <AiMetricCard label={t("stats.failedTraces")} value={String(details.traces.failed)} />
      </div>

      <Tabs defaultValue="forecast">
        <TabsList
          variant="line"
          className="w-full flex-nowrap justify-start gap-0 overflow-x-auto overflow-y-hidden no-scrollbar sm:flex-wrap sm:overflow-visible"
        >
          <TabsTrigger value="forecast">{t("tabs.forecast")}</TabsTrigger>
          <TabsTrigger value="sla">{t("tabs.sla")}</TabsTrigger>
          <TabsTrigger value="report">{t("tabs.report")}</TabsTrigger>
          <TabsTrigger value="langfuse">{t("tabs.langfuse")}</TabsTrigger>
          <TabsTrigger value="evaluation">{t("tabs.evaluation")}</TabsTrigger>
        </TabsList>

        <TabsContent value="forecast" className="space-y-4 pt-4">
          <Alert variant={passedForecast === details.forecastRows.length ? "success" : "warning"}>
            <AlertTitle>
              {passedForecast === details.forecastRows.length
                ? t("scaling.noneTitle")
                : t("scaling.neededTitle")}
            </AlertTitle>
            <AlertDescription>
              {t("scaling.body", { passed: passedForecast, total: details.forecastRows.length })}
            </AlertDescription>
          </Alert>
          <ComponentCard title={t("summaryTitle")}>
            <div className="space-y-2">
              <KeyValueRow label={t("run")} value={run.id} />
              <KeyValueRow label={t("workload")} value={run.workloadName} />
              <KeyValueRow label={t("scenario")} value={run.scenarioName} />
              <KeyValueRow label={t("started")} value={formatDate(run.startedAt)} />
              <KeyValueRow label={t("finished")} value={formatDate(run.finishedAt)} />
            </div>
          </ComponentCard>

          <ComponentCard title={t("forecastTitle")} desc={t("forecastDesc")}>
            <ListingTableShell>
              <Table className="min-w-3xl">
                <ListingTableHeaderRow>
                  <TableCell isHeader className={headerCell}>
                    {t("metric")}
                  </TableCell>
                  <TableCell isHeader className={headerCell}>
                    {t("observed")}
                  </TableCell>
                  <TableCell isHeader className={headerCell}>
                    {t("threshold")}
                  </TableCell>
                  <TableCell isHeader className={headerCell}>
                    {t("percentOfLimit")}
                  </TableCell>
                  <TableCell isHeader className={headerCell}>
                    {t("exceeded")}
                  </TableCell>
                  <TableCell isHeader className={headerCell}>
                    {t("result")}
                  </TableCell>
                </ListingTableHeaderRow>
                <TableBody>
                  {details.forecastRows.map((row) => (
                    <TableRow key={row.metric}>
                      <TableCell className={cell}>{tMetric(row.metric)}</TableCell>
                      <TableCell className={cell}>{row.observed}</TableCell>
                      <TableCell className={cell}>{row.threshold}</TableCell>
                      <TableCell className={cell}>
                        <div className="flex items-center gap-2">
                          <div className="h-1.5 w-24 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
                            <div
                              className={`h-full rounded-full ${row.result === "pass" ? "bg-brand-cyan-500" : "bg-brand-magenta-500"}`}
                              style={{ width: `${row.percentOfLimit}%` }}
                            />
                          </div>
                          <span className="text-xs text-muted-foreground">{row.percentOfLimit}%</span>
                        </div>
                      </TableCell>
                      <TableCell className={cell}>
                        {t("exceededValue", { exceeded: row.exceeded, allowed: row.allowed })}
                      </TableCell>
                      <TableCell className={cell}>
                        <MetricResultBadge result={row.result} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </ListingTableShell>
          </ComponentCard>

          <ComponentCard title={t("timeSplitTitle")} desc={t("timeSplitDesc")}>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <AiMetricCard label={t("timeSplit.app")} value={`${details.timeSplit.appMs} ms`} />
              <AiMetricCard label={t("timeSplit.model")} value={`${details.timeSplit.modelMs} ms`} />
              <AiMetricCard
                label={t("timeSplit.database")}
                value={`${details.timeSplit.databaseMs} ms`}
              />
              <AiMetricCard label={t("timeSplit.tool")} value={`${details.timeSplit.toolMs} ms`} />
            </div>
          </ComponentCard>
        </TabsContent>

        <TabsContent value="sla" className="pt-4">
          <ComponentCard title={t("slaTitle")} desc={t("slaDesc")}>
            <ListingTableShell>
              <Table className="min-w-2xl">
                <ListingTableHeaderRow>
                  <TableCell isHeader className={headerCell}>
                    {t("metric")}
                  </TableCell>
                  <TableCell isHeader className={headerCell}>
                    {t("result")}
                  </TableCell>
                  <TableCell isHeader className={headerCell}>
                    {t("actual")}
                  </TableCell>
                  <TableCell isHeader className={headerCell}>
                    {t("threshold")}
                  </TableCell>
                </ListingTableHeaderRow>
                <TableBody>
                  {details.slaRows.map((row) => (
                    <TableRow key={row.metric}>
                      <TableCell className={cell}>
                        {tMetric(row.metric)}
                        {row.advisory ? (
                          <span className="ms-2 text-xs text-muted-foreground">{t("advisory")}</span>
                        ) : null}
                      </TableCell>
                      <TableCell className={cell}>
                        <MetricResultBadge result={row.result} advisory={row.advisory} />
                      </TableCell>
                      <TableCell className={cell}>{row.actual}</TableCell>
                      <TableCell className={cell}>{row.threshold}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </ListingTableShell>
            {advisoryFailures.length > 0 ? (
              <ul className="mt-3 list-disc space-y-1 ps-5 text-muted-foreground-xs">
                {advisoryFailures.map((row) => (
                  <li key={row.metric}>
                    {t("shadowNote", {
                      metric: tMetric(row.metric),
                      actual: row.actual,
                      threshold: row.threshold,
                    })}
                  </li>
                ))}
              </ul>
            ) : null}
          </ComponentCard>
        </TabsContent>

        <TabsContent value="report" className="pt-4">
          <ComponentCard title={t("reportTitle")} desc={t("reportDesc")}>
            <ListingTableShell>
              <Table className="min-w-2xl">
                <ListingTableHeaderRow>
                  <TableCell isHeader className={headerCell}>
                    #
                  </TableCell>
                  <TableCell isHeader className={headerCell}>
                    {t("metric")}
                  </TableCell>
                  <TableCell isHeader className={headerCell}>
                    {t("value")}
                  </TableCell>
                </ListingTableHeaderRow>
                <TableBody>
                  {details.reportRows.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell className={cell}>{row.id}</TableCell>
                      <TableCell className={cell}>{tMetric(row.metric)}</TableCell>
                      <TableCell className={cell}>{row.value}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </ListingTableShell>
          </ComponentCard>
        </TabsContent>

        <TabsContent value="langfuse" className="space-y-4 pt-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <AiMetricCard label={t("langfuse.avgTtft")} value={`${details.langfuse.avgTtftMs} ms`} />
            <AiMetricCard label={t("langfuse.p95Ttft")} value={`${details.langfuse.p95TtftMs} ms`} />
            <AiMetricCard label={t("langfuse.avgLatency")} value={`${details.langfuse.avgLatencyMs} ms`} />
            <AiMetricCard label={t("langfuse.p95Latency")} value={`${details.langfuse.p95LatencyMs} ms`} />
            <AiMetricCard label={t("langfuse.totalCost")} value={details.langfuse.totalCost} />
            <AiMetricCard
              label={t("langfuse.totalTokens")}
              value={details.langfuse.totalTokens.toLocaleString("en-US")}
            />
            <AiMetricCard
              label={t("langfuse.throughput")}
              value={t("langfuse.perMinute", { value: details.langfuse.throughputPerMin })}
            />
            <AiMetricCard label={t("langfuse.errorRate")} value={details.langfuse.errorRate} />
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            <DistributionTable
              title={t("langfuse.latencyDistribution")}
              rows={details.langfuse.latencyDistribution}
            />
            <DistributionTable
              title={t("langfuse.ttftDistribution")}
              rows={details.langfuse.ttftDistribution}
            />
          </div>
        </TabsContent>

        <TabsContent value="evaluation" className="space-y-4 pt-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <AiMetricCard
              label={t("evaluation.acceptedAnswerRate")}
              value={`${details.evaluation.acceptedAnswerRate}%`}
            />
            <AiMetricCard
              label={t("evaluation.semanticQuality")}
              value={String(details.evaluation.semanticQuality)}
            />
            <AiMetricCard label={t("evaluation.evaluated")} value={String(details.evaluation.evaluated)} />
            <AiMetricCard label={t("evaluation.passed")} value={String(details.evaluation.passed)} />
          </div>
          <ComponentCard title={t("evaluation.title")} desc={t("evaluation.desc")}>
            <div className="space-y-2">
              <KeyValueRow label={t("evaluation.judge")} value={details.evaluation.judge} />
              <KeyValueRow label={t("evaluation.job")} value={details.evaluation.job} />
              <KeyValueRow
                label={t("evaluation.threshold")}
                value={String(details.evaluation.threshold)}
              />
            </div>
          </ComponentCard>
        </TabsContent>
      </Tabs>

      <div className="flex flex-wrap items-center justify-between gap-3">
        {workload ? (
          <ManagedAiArtifactWayfinding workloadId={workload.id} hubTab="profiling" />
        ) : null}
        {deployed && workload ? (
          <Link
            href={`/ai-models/managed-ai/reports/${workload.id}`}
            className={appPrimaryButtonClass}
          >
            {t("openReport")}
          </Link>
        ) : null}
      </div>
    </div>
  );
}
