"use client";

import {
  appCompactBrandOutlineButtonClass,
  appCompactOutlineButtonClass,
  appPrimaryButtonClass,
} from "@/components/common/app-button-classes";
import ComponentCard from "@/components/common/component-card";
import DashboardPageHero from "@/components/common/dashboard-page-hero";
import KeyValueRow from "@/components/common/key-value-row";
import {
  listingTableActionsHeaderClass,
  listingTableBodyCellClass,
  listingTableHeaderCellClass,
} from "@/components/common/listing/listing-classes";
import ListingTableHeaderRow from "@/components/common/listing/listing-table-header-row";
import ListingTableShell from "@/components/common/listing/listing-table-shell";
import AiMetricCard from "@/components/main/ai-models/shared/ai-metric-card";
import AiPageLoading from "@/components/main/ai-models/shared/ai-page-loading";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { useManagedAiStore } from "../../hooks/use-managed-ai-store";
import ManagedAiArtifactWayfinding from "../../shared/managed-ai-artifact-wayfinding";
import { hashString } from "../../lib/deterministic";
import {
  buildReportSessions,
  listWorkloadDatasets,
  type ReportTurn,
} from "../../lib/report-data";
import { useFormatDateTime } from "../../shared/status-badges";

const headerCell = listingTableHeaderCellClass;
const cell = listingTableBodyCellClass;

function similarityFor(base: number | null, datasetIndex: number, turnId: string): number | null {
  if (base === null) {
    return null;
  }
  if (datasetIndex === 0) {
    return base;
  }
  const offset = (hashString(`${datasetIndex}-${turnId}`) % 13) - 6;
  return Math.max(0, Math.min(100, base + offset));
}

export default function ManagedAiReportDetails({ workloadId }: { workloadId: string }) {
  const t = useTranslations("aiModels.managedAi.reportDetail");
  const tCrumb = useTranslations("aiModels.managedAi");
  const tSidebar = useTranslations("sidebar.items");
  const formatDate = useFormatDateTime();
  const state = useManagedAiStore();
  const { hydrated, getWorkload, selectedDatasets, applyDataset, endpoints } = state;
  const [inspected, setInspected] = useState<ReportTurn | null>(null);

  const workload = getWorkload(workloadId);
  const liveSessions = state.liveReportSessions[workloadId] ?? [];
  const sessions = useMemo(
    () => buildReportSessions(workloadId, liveSessions),
    [liveSessions, workloadId],
  );
  const datasets = listWorkloadDatasets(state, workloadId);

  if (!hydrated) {
    return <AiPageLoading />;
  }

  if (!workload) {
    return (
      <div className="rounded-md border border-dashed border-gray-300 p-10 text-center dark:border-gray-700">
        <p className="text-muted-foreground-sm">{t("notFound")}</p>
        <Link
          href="/ai-models/managed-ai?tab=reports"
          className={`${appPrimaryButtonClass} mt-4 inline-flex`}
        >
          {t("backToList")}
        </Link>
      </div>
    );
  }

  const deployedScenario = workload.scenarios.find((s) => s.deployment.status === "succeeded");
  const selectedId = selectedDatasets[workloadId] ?? datasets[0]?.id ?? "";
  const datasetIndex = Math.max(
    0,
    datasets.findIndex((dataset) => dataset.id === selectedId),
  );

  const allTurns = sessions.flatMap((session) => session.turns);
  const scoredTurns = allTurns.filter(
    (turn) => similarityFor(turn.similarity, datasetIndex, turn.id) !== null,
  );
  const reAsks = allTurns.filter((turn) => turn.reAsk).length;
  const liveInteractions =
    endpoints
      .filter((endpoint) => endpoint.workloadId === workloadId)
      .reduce((sum, endpoint) => sum + endpoint.interactions, 0) || allTurns.length;
  const inspectedSimilarity = inspected
    ? similarityFor(inspected.similarity, datasetIndex, inspected.id)
    : null;

  return (
    <div className="space-y-6 pb-2">
      <DashboardPageHero
        breadcrumbLabel={workload.name}
        crumbs={[
          { label: tCrumb("crumbs.home"), href: "/" },
          { label: tSidebar("managedAi"), href: "/ai-models/managed-ai" },
          {
            label: tCrumb("tabs.workloads"),
            href: "/ai-models/managed-ai?tab=workloads",
          },
          {
            label: workload.name,
            href: `/ai-models/managed-ai/workloads/${workload.id}`,
          },
          { label: t("crumb") },
        ]}
        title={t("title", { workload: workload.name })}
        subtitle={t("subtitle")}
        action={
          deployedScenario ? (
            <Badge variant="light" color="success" size="default">
              {deployedScenario.name}
            </Badge>
          ) : undefined
        }
      />

      {!deployedScenario ? (
        <Alert variant="warning">
          <AlertDescription>{t("notDeployed")}</AlertDescription>
        </Alert>
      ) : null}

      <ComponentCard title={t("datasetTitle")} desc={t("datasetDesc")}>
        <ul className="space-y-2">
          {datasets.map((dataset) => {
            const inUse = dataset.id === selectedId;
            return (
              <li
                key={dataset.id}
                className={`flex flex-wrap items-center justify-between gap-3 rounded-md border px-4 py-3 ${
                  inUse
                    ? "border-brand-500 bg-brand-50 dark:border-brand-400 dark:bg-brand-500/10"
                    : "border-gray-200 dark:border-gray-800"
                }`}
              >
                <div className="min-w-0">
                  <p className="flex items-center gap-2 text-sm font-semibold text-gray-800 dark:text-white/90">
                    {t("datasetName")}
                    {inUse ? (
                      <Badge variant="light" color="primary" size="sm">
                        {t("inUse")}
                      </Badge>
                    ) : null}
                    {dataset.updatedFromOptimize ? (
                      <Badge variant="light" color="info" size="sm">
                        {t("fromOptimize")}
                      </Badge>
                    ) : null}
                  </p>
                  <p className="text-muted-foreground-xs break-all">
                    {t("datasetMeta", {
                      id: dataset.id,
                      records: dataset.records,
                      artifacts: dataset.artifacts,
                      date: formatDate(dataset.createdAt),
                    })}
                  </p>
                </div>
                <Button
                  type="button"
                  className={appCompactOutlineButtonClass}
                  disabled={inUse}
                  onClick={() => applyDataset(workloadId, dataset.id)}
                >
                  {inUse ? t("applied") : t("apply")}
                </Button>
              </li>
            );
          })}
        </ul>
      </ComponentCard>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <AiMetricCard label={t("stats.liveInteractions")} value={String(liveInteractions)} />
        <AiMetricCard label={t("stats.scored")} value={String(scoredTurns.length)} />
        <AiMetricCard
          label={t("stats.reAskRate")}
          value={`${((reAsks / Math.max(1, allTurns.length)) * 100).toFixed(1)}%`}
        />
        <AiMetricCard label={t("stats.humanEscalation")} value={t("notInstrumented")} />
      </div>

      <div className="space-y-4">
        <h2 className="text-base font-medium text-gray-800 dark:text-white/90">
          {t("sessionsTitle")}
        </h2>
        {sessions.map((session) => {
          const scores = session.turns
            .map((turn) => similarityFor(turn.similarity, datasetIndex, turn.id))
            .filter((value): value is number => value !== null);
          const avg = scores.length
            ? `${Math.round(scores.reduce((sum, v) => sum + v, 0) / scores.length)}%`
            : "—";
          const sessionReAsks = session.turns.filter((turn) => turn.reAsk).length;
          return (
            <ComponentCard
              key={session.id}
              title={session.id}
              desc={t("sessionMeta", {
                start: formatDate(session.startedAt),
                end: formatDate(session.endedAt),
                avg,
                scored: scores.length,
                reAsks: sessionReAsks,
              })}
              headerAction={
                <Badge variant="light" color="gray" size="sm">
                  {t("interactions", { count: session.turns.length })}
                </Badge>
              }
            >
              <ListingTableShell>
                <Table className="min-w-3xl">
                  <ListingTableHeaderRow>
                    <TableCell isHeader className={headerCell}>
                      {t("turn")}
                    </TableCell>
                    <TableCell isHeader className={headerCell}>
                      {t("trace")}
                    </TableCell>
                    <TableCell isHeader className={headerCell}>
                      {t("time")}
                    </TableCell>
                    <TableCell isHeader className={headerCell}>
                      {t("question")}
                    </TableCell>
                    <TableCell isHeader className={headerCell}>
                      {t("similarity")}
                    </TableCell>
                    <TableCell isHeader className={headerCell}>
                      {t("reAsk")}
                    </TableCell>
                    <TableCell isHeader className={headerCell}>
                      {t("hitl")}
                    </TableCell>
                    <TableCell isHeader className={listingTableActionsHeaderClass}>
                      {t("actions")}
                    </TableCell>
                  </ListingTableHeaderRow>
                  <TableBody>
                    {session.turns.map((turn) => {
                      const similarity = similarityFor(turn.similarity, datasetIndex, turn.id);
                      return (
                        <TableRow key={turn.id}>
                          <TableCell className={cell}>{turn.turn}</TableCell>
                          <TableCell className={`${cell} font-mono text-xs text-brand-emphasis`}>
                            {turn.trace.slice(0, 16)}…
                          </TableCell>
                          <TableCell className={cell}>{formatDate(turn.time)}</TableCell>
                          <TableCell className={cell}>{turn.question}</TableCell>
                          <TableCell className={cell}>
                            {similarity === null ? (
                              <span className="text-muted-foreground">{t("skipped")}</span>
                            ) : (
                              `${similarity}%`
                            )}
                          </TableCell>
                          <TableCell className={cell}>
                            {turn.reAsk ? (
                              <Badge variant="light" color="warning" size="sm">
                                {t("yes")}
                              </Badge>
                            ) : (
                              "—"
                            )}
                          </TableCell>
                          <TableCell className={cell}>{turn.hitl ? t("yes") : "—"}</TableCell>
                          <TableCell className={`${cell} text-end`}>
                            <Button
                              type="button"
                              className={appCompactBrandOutlineButtonClass}
                              onClick={() => setInspected(turn)}
                            >
                              {t("details")}
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </ListingTableShell>
            </ComponentCard>
          );
        })}
      </div>

      <Dialog open={inspected != null} onOpenChange={(open) => !open && setInspected(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{t("turnDialogTitle", { turn: inspected?.turn ?? 0 })}</DialogTitle>
            <DialogDescription className="break-all">{inspected?.trace}</DialogDescription>
          </DialogHeader>
          {inspected ? (
            <div className="space-y-3">
              <div className="space-y-2">
                <KeyValueRow label={t("time")} value={formatDate(inspected.time)} />
                <KeyValueRow label={t("intent")} value={t(`intents.${inspected.intent}`)} />
                <KeyValueRow
                  label={t("similarity")}
                  value={inspectedSimilarity === null ? t("skipped") : `${inspectedSimilarity}%`}
                />
                <KeyValueRow label={t("reAsk")} value={inspected.reAsk ? t("yes") : t("no")} />
                <KeyValueRow label={t("hitl")} value={inspected.hitl ? t("yes") : t("no")} />
              </div>
              <div>
                <p className="mb-1 text-xs font-medium text-muted-foreground">{t("question")}</p>
                <p className="rounded-md border border-gray-200 p-3 text-sm dark:border-gray-800">
                  {inspected.question}
                </p>
              </div>
              <div>
                <p className="mb-1 text-xs font-medium text-muted-foreground">{t("answer")}</p>
                <p className="rounded-md border border-gray-200 p-3 text-sm dark:border-gray-800">
                  {inspected.answer}
                </p>
              </div>
            </div>
          ) : null}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setInspected(null)}>
              {t("close")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ManagedAiArtifactWayfinding workloadId={workload.id} hubTab="reports" />
    </div>
  );
}
