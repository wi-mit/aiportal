"use client";

import {
  appCompactOutlineButtonClass,
  appCompactPrimaryButtonClass,
  appPrimaryButtonClass,
} from "@/components/common/app-button-classes";
import ComponentCard from "@/components/common/component-card";
import DashboardPageHero from "@/components/common/dashboard-page-hero";
import {
  listingTableBodyCellClass,
  listingTableHeaderCellClass,
} from "@/components/common/listing/listing-classes";
import ListingStackedCell from "@/components/common/listing/listing-stacked-cell";
import ListingTableHeaderRow from "@/components/common/listing/listing-table-header-row";
import ListingTableShell from "@/components/common/listing/listing-table-shell";
import AiMetricCard from "@/components/main/ai-models/shared/ai-metric-card";
import AiPageLoading from "@/components/main/ai-models/shared/ai-page-loading";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Slider } from "@/components/ui/slider";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { useManagedAiStore } from "../../hooks/use-managed-ai-store";
import ManagedAiArtifactWayfinding from "../../shared/managed-ai-artifact-wayfinding";
import { buildReportSessions } from "../../lib/report-data";

const headerCell = listingTableHeaderCellClass;
const cell = listingTableBodyCellClass;

type PendingAction = "profile" | "rl" | null;

export default function ManagedAiOptimizeDetails({ workloadId }: { workloadId: string }) {
  const t = useTranslations("aiModels.managedAi.optimizeDetail");
  const tReport = useTranslations("aiModels.managedAi.reportDetail");
  const tCrumb = useTranslations("aiModels.managedAi");
  const tSidebar = useTranslations("sidebar.items");
  const { hydrated, getWorkload, addProfileDataset, liveReportSessions } = useManagedAiStore();

  const [range, setRange] = useState<[number, number]>([50, 80]);
  const [excluded, setExcluded] = useState<Set<string>>(new Set());
  const [pending, setPending] = useState<PendingAction>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const workload = getWorkload(workloadId);
  const turns = useMemo(
    () =>
      buildReportSessions(workloadId, liveReportSessions[workloadId] ?? []).flatMap(
        (session) => session.turns,
      ),
    [liveReportSessions, workloadId],
  );
  const inBand = (similarity: number | null) =>
    similarity !== null && similarity >= range[0] && similarity <= range[1];
  const selected = turns.filter((turn) => inBand(turn.similarity) && !excluded.has(turn.id));

  if (!hydrated) {
    return <AiPageLoading />;
  }

  if (!workload) {
    return (
      <div className="rounded-md border border-dashed border-gray-300 p-10 text-center dark:border-gray-700">
        <p className="text-muted-foreground-sm">{t("notFound")}</p>
        <Link
          href="/ai-models/managed-ai?tab=optimize"
          className={`${appPrimaryButtonClass} mt-4 inline-flex`}
        >
          {t("backToList")}
        </Link>
      </div>
    );
  }

  function toggle(id: string, checked: boolean) {
    setExcluded((prev) => {
      const next = new Set(prev);
      if (checked) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  function confirmPending() {
    if (pending === "profile") {
      addProfileDataset(workloadId, selected.length);
      setNotice(t("datasetUpdated", { count: selected.length }));
    } else if (pending === "rl") {
      setNotice(t("rlGenerated", { count: selected.length }));
    }
    setPending(null);
  }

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
      />

      {notice ? (
        <Alert variant="success">
          <AlertDescription>{notice}</AlertDescription>
        </Alert>
      ) : null}

      <ComponentCard
        title={t("filterTitle")}
        desc={t("filterDesc")}
        headerAction={
          <span className="text-sm font-semibold text-gray-800 dark:text-white/90">
            {range[0]} – {range[1]}
          </span>
        }
      >
        <Slider
          aria-label={t("filterTitle")}
          min={0}
          max={100}
          step={1}
          value={range}
          onValueChange={(value) => {
            if (Array.isArray(value) && value.length === 2) {
              setRange([value[0], value[1]]);
            }
          }}
        />
      </ComponentCard>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <AiMetricCard label={t("stats.selected")} value={String(selected.length)} />
        <AiMetricCard label={t("stats.forProfile")} value={String(selected.length)} />
        <AiMetricCard label={t("stats.forRl")} value={String(selected.length)} />
        <AiMetricCard label={t("stats.excluded")} value={String(turns.length - selected.length)} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <ListingTableShell>
          <Table className="min-w-2xl">
            <ListingTableHeaderRow>
              <TableCell isHeader className={headerCell}>
                {t("include")}
              </TableCell>
              <TableCell isHeader className={headerCell}>
                {t("question")}
              </TableCell>
              <TableCell isHeader className={headerCell}>
                {t("intent")}
              </TableCell>
              <TableCell isHeader className={headerCell}>
                {t("similarity")}
              </TableCell>
              <TableCell isHeader className={headerCell}>
                {t("efficiency")}
              </TableCell>
            </ListingTableHeaderRow>
            <TableBody>
              {turns.map((turn) => {
                const eligible = inBand(turn.similarity);
                return (
                  <TableRow key={turn.id}>
                    <TableCell className={cell}>
                      <Checkbox
                        checked={eligible && !excluded.has(turn.id)}
                        disabled={!eligible}
                        aria-label={turn.question}
                        onCheckedChange={(checked) => toggle(turn.id, Boolean(checked))}
                      />
                    </TableCell>
                    <TableCell className={cell}>
                      <ListingStackedCell
                        primary={turn.question}
                        secondary={turn.trace.slice(0, 16)}
                        secondaryClassName="font-mono"
                      />
                    </TableCell>
                    <TableCell className={cell}>{tReport(`intents.${turn.intent}`)}</TableCell>
                    <TableCell className={cell}>
                      {turn.similarity === null ? (
                        <span className="text-muted-foreground">{tReport("skipped")}</span>
                      ) : (
                        <Badge variant="light" color={eligible ? "primary" : "gray"} size="sm">
                          {turn.similarity}%
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className={cell}>
                      {turn.reAsk ? t("needsReview") : t("efficient")}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </ListingTableShell>

        <ComponentCard title={t("actionsTitle")} desc={t("actionsDesc")}>
          <div className="flex flex-col gap-3">
            <Button
              type="button"
              className={appCompactPrimaryButtonClass}
              disabled={selected.length === 0}
              onClick={() => setPending("profile")}
            >
              {t("updateDataset", { count: selected.length })}
            </Button>
            <Button
              type="button"
              className={appCompactOutlineButtonClass}
              disabled={selected.length === 0}
              onClick={() => setPending("rl")}
            >
              {t("generateRl", { count: selected.length })}
            </Button>
            <Button type="button" className={appCompactOutlineButtonClass} disabled>
              {t("fineTune")}
            </Button>
            <p className="text-muted-foreground-xs">{t("fineTuneHint")}</p>
          </div>
        </ComponentCard>
      </div>

      <Dialog open={pending != null} onOpenChange={(open) => !open && setPending(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{pending === "rl" ? t("confirmRlTitle") : t("confirmTitle")}</DialogTitle>
            <DialogDescription>
              {pending === "rl"
                ? t("confirmRlBody", { count: selected.length })
                : t("confirmBody", { count: selected.length })}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setPending(null)}>
              {t("cancel")}
            </Button>
            <Button type="button" className={appPrimaryButtonClass} onClick={confirmPending}>
              {pending === "rl" ? t("confirmRl") : t("confirm")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ManagedAiArtifactWayfinding workloadId={workload.id} hubTab="optimize" />
    </div>
  );
}
