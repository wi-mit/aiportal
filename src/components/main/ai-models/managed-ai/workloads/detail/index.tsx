"use client";

import {
  appCompactBrandOutlineButtonClass,
  appCompactOutlineButtonClass,
  appCompactPrimaryButtonClass,
  appPrimaryButtonClass,
} from "@/components/common/app-button-classes";
import ComponentCard from "@/components/common/component-card";
import DashboardPageHero from "@/components/common/dashboard-page-hero";
import KeyValueRow from "@/components/common/key-value-row";
import AiPageLoading from "@/components/main/ai-models/shared/ai-page-loading";
import { getCompartmentLabel } from "@/components/main/compute/lib/compartments";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { useManagedAiStore } from "../../hooks/use-managed-ai-store";
import { findActiveManagedAiStage } from "../../lib/find-active-stage";
import { aggregateJourneyFlags } from "../../lib/journey-state";
import type { ManagedAiScenario } from "../../lib/types";
import ManagedAiHubWayfinding from "../../shared/managed-ai-hub-wayfinding";
import ManagedAiWorkflowStrip from "../../shared/managed-ai-workflow-strip";
import { parseWdfTags } from "../../lib/wdf";
import { useFormatDateTime } from "../../shared/status-badges";
import LifecycleStageCard from "./lifecycle-stage-card";
import ProfileConfirmDialog from "./profile-confirm-dialog";
import StageProgressDialog from "./stage-progress-dialog";
import WdfDialog from "./wdf-dialog";

export default function ManagedAiWorkloadDetail({ workloadId }: { workloadId: string }) {
  const t = useTranslations("aiModels.managedAi.detail");
  const tCrumb = useTranslations("aiModels.managedAi");
  const tSidebar = useTranslations("sidebar.items");
  const formatDate = useFormatDateTime();
  const {
    hydrated,
    getWorkload,
    getRepository,
    endpoints,
    startIngestion,
    startProfiling,
    startDeployment,
    selectWorkloadVersion,
    dataSources,
  } = useManagedAiStore();

  const [wdfOpen, setWdfOpen] = useState(false);
  const [wdfKey, setWdfKey] = useState(0);
  const [profileOpen, setProfileOpen] = useState(false);
  const [profileTarget, setProfileTarget] = useState<ManagedAiScenario | null>(null);

  const workload = getWorkload(workloadId);
  const repository = workload ? getRepository(workload.repositoryId) : undefined;
  const activeStage = useMemo(
    () => (workload ? findActiveManagedAiStage(workload) : null),
    [workload],
  );

  if (!hydrated) {
    return <AiPageLoading />;
  }

  if (!workload) {
    return (
      <div className="rounded-md border border-dashed border-gray-300 p-10 text-center dark:border-gray-700">
        <p className="text-muted-foreground-sm">{t("notFound")}</p>
        <Link href="/ai-models/managed-ai" className={`${appPrimaryButtonClass} mt-4 inline-flex`}>
          {t("backToList")}
        </Link>
      </div>
    );
  }

  const tags = parseWdfTags(workload.wdfEditable);
  const versionItems = workload.versions.map((version, index) => ({
    value: version,
    label: index === 0 ? t("latestVersion", { version }) : `v${version}`,
  }));
  const runningEndpoints = endpoints.filter((endpoint) => endpoint.status === "running").length;
  const journey = aggregateJourneyFlags([workload]);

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
          { label: workload.name },
        ]}
        title={workload.name}
        subtitle={workload.description}
        action={
          <Field className="w-44">
            <FieldLabel htmlFor="mai-workload-version" className="sr-only">
              {t("version")}
            </FieldLabel>
            <Select
              items={versionItems}
              value={workload.version}
              onValueChange={(value) => {
                if (value) {
                  selectWorkloadVersion(workload.id, value);
                }
              }}
            >
              <SelectTrigger id="mai-workload-version" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {versionItems.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
        }
      />

      <ManagedAiWorkflowStrip
        variant="workload"
        repositoryCount={1}
        workloadCount={1}
        hasIngested={journey.hasIngested}
        hasProfiled={journey.hasProfiled}
        hasDeployed={journey.hasDeployed}
      />
      <ManagedAiHubWayfinding />

      <ComponentCard
        title={t("overviewTitle")}
        headerAction={
          <Button
            type="button"
            className={appCompactBrandOutlineButtonClass}
            onClick={() => {
              setWdfKey((key) => key + 1);
              setWdfOpen(true);
            }}
          >
            {t("editWdf")}
          </Button>
        }
      >
        <div className="space-y-2">
          <KeyValueRow label={t("repository")} value={repository?.name ?? "—"} />
          <KeyValueRow label={t("repositoryUrl")} value={repository?.url ?? "—"} />
          <KeyValueRow
            label={t("compartment")}
            value={repository ? getCompartmentLabel(repository.compartmentId) : "—"}
          />
          <KeyValueRow label={t("branch")} value={repository?.branch ?? "—"} />
          <KeyValueRow label={t("commit")} value={repository?.commit ?? "—"} />
          <KeyValueRow label={t("wdfPath")} value={workload.wdfPath} />
          <KeyValueRow
            label={t("dataSources")}
            value={
              dataSources
                .filter(
                  (d) =>
                    d.repositoryId === workload.repositoryId &&
                    d.usedBy.includes(workload.templateKey),
                )
                .map((d) => d.name)
                .join(", ") || "—"
            }
          />
          <KeyValueRow
            label={t("validation")}
            value={
              <Badge variant="light" color={workload.valid ? "success" : "error"} size="sm">
                {workload.valid ? t("valid") : t("invalid")}
              </Badge>
            }
          />
          <KeyValueRow label={t("created")} value={formatDate(workload.createdAt)} />
          <KeyValueRow label={t("updated")} value={formatDate(workload.updatedAt)} />
          <KeyValueRow
            label={t("tags")}
            value={
              tags.length === 0 ? (
                <span className="text-muted-foreground">{t("noTags")}</span>
              ) : (
                <span className="flex flex-wrap justify-end gap-1.5">
                  {tags.map((tag) => (
                    <Badge key={tag.key} variant="light" color="gray" size="sm">
                      {tag.key}={tag.value}
                    </Badge>
                  ))}
                </span>
              )
            }
          />
        </div>
        <p className="mt-3 text-muted-foreground-xs">{t("tagsHint")}</p>
      </ComponentCard>

      {workload.scenarios.map((scenario) => {
        const ingested = scenario.ingestion.status === "succeeded";
        const profiled = scenario.profiling.status === "succeeded";
        const deployed = scenario.deployment.status === "succeeded";
        const ingesting = ["queued", "running"].includes(scenario.ingestion.status);
        const profiling = ["queued", "running"].includes(scenario.profiling.status);
        const deploying = ["queued", "running"].includes(scenario.deployment.status);

        return (
          <ComponentCard
            key={scenario.id}
            title={scenario.name}
            desc={scenario.description}
            headerAction={
              <Badge
                variant="light"
                color={scenario.kind === "native" ? "primary" : "gray"}
                size="sm"
              >
                {t(scenario.kind === "native" ? "nativeBadge" : "alternateBadge")}
              </Badge>
            }
          >
            <div className="grid gap-4 md:grid-cols-3">
              <LifecycleStageCard
                title={t("stages.ingestion.title")}
                description={t("stages.ingestion.description")}
                status={scenario.ingestion.status}
                lastActivity={scenario.ingestion.lastActivity}
                runId={scenario.ingestion.runId}
                runIdLabel={t("runId")}
                lastActivityLabel={t("lastActivity")}
                actions={
                  <Button
                    type="button"
                    className={appCompactPrimaryButtonClass}
                    disabled={ingesting}
                    onClick={() => startIngestion(workload.id, scenario.id)}
                  >
                    {ingesting ? t("ingesting") : ingested ? t("reingest") : t("ingest")}
                  </Button>
                }
              />

              <LifecycleStageCard
                title={t("stages.profiling.title")}
                description={t("stages.profiling.description")}
                status={scenario.profiling.status}
                lastActivity={scenario.profiling.lastActivity}
                runId={scenario.profiling.runId}
                runIdLabel={t("runId")}
                lastActivityLabel={t("lastActivity")}
                extra={
                  scenario.profiling.verdict ? (
                    <Badge
                      variant="light"
                      color={scenario.profiling.verdict === "pass" ? "success" : "error"}
                      size="sm"
                    >
                      {t(scenario.profiling.verdict === "pass" ? "slaPass" : "slaFail")}
                    </Badge>
                  ) : undefined
                }
                hint={!ingested ? t("needsIngestion") : t("profileHint")}
                actions={
                  <>
                    <Button
                      type="button"
                      className={appCompactPrimaryButtonClass}
                      disabled={!ingested || profiling}
                      onClick={() => {
                        setProfileTarget(scenario);
                        setProfileOpen(true);
                      }}
                    >
                      {profiling ? t("profilingInProgress") : t("profile")}
                    </Button>
                    {scenario.profiling.profilingRunId ? (
                      <Link
                        href={`/ai-models/managed-ai/profiling/${scenario.profiling.profilingRunId}`}
                        className={appCompactOutlineButtonClass}
                      >
                        {t("viewResults")}
                      </Link>
                    ) : null}
                  </>
                }
              />

              <LifecycleStageCard
                title={t("stages.deployment.title")}
                description={t("stages.deployment.description")}
                status={scenario.deployment.status}
                lastActivity={scenario.deployment.lastActivity}
                runId={scenario.deployment.runId}
                runIdLabel={t("runId")}
                lastActivityLabel={t("lastActivity")}
                extra={
                  scenario.deployment.url ? (
                    <p className="break-all text-xs text-brand-emphasis">{scenario.deployment.url}</p>
                  ) : undefined
                }
                hint={
                  !profiled
                    ? t("needsProfile")
                    : scenario.profiling.verdict === "fail" && !deployed
                      ? t("slaFailHint")
                      : undefined
                }
                actions={
                  <>
                    <Button
                      type="button"
                      className={appCompactPrimaryButtonClass}
                      disabled={
                        !profiled ||
                        deploying ||
                        (scenario.profiling.verdict === "fail" && !deployed)
                      }
                      onClick={() => startDeployment(workload.id, scenario.id)}
                    >
                      {deploying ? t("deploying") : deployed ? t("redeploy") : t("deploy")}
                    </Button>
                    {deployed ? (
                      <>
                        {(() => {
                          const live = endpoints.find(
                            (item) =>
                              item.scenarioId === scenario.id && item.status === "running",
                          );
                          return live ? (
                            <Link
                              href={`/ai-models/managed-ai/deployments/${live.id}?tab=playground`}
                              className={appCompactPrimaryButtonClass}
                            >
                              {t("openPlayground")}
                            </Link>
                          ) : null;
                        })()}
                        <Link
                          href={`/ai-models/managed-ai/reports/${workload.id}`}
                          className={appCompactOutlineButtonClass}
                        >
                          {t("viewReport")}
                        </Link>
                        <Link
                          href={`/ai-models/managed-ai/optimize/${workload.id}`}
                          className={appCompactOutlineButtonClass}
                        >
                          {t("optimize")}
                        </Link>
                      </>
                    ) : null}
                  </>
                }
              />
            </div>
          </ComponentCard>
        );
      })}

      <WdfDialog key={wdfKey} workload={workload} open={wdfOpen} onOpenChange={setWdfOpen} />

      <ProfileConfirmDialog
        open={profileOpen}
        onOpenChange={setProfileOpen}
        workloadName={workload.name}
        scenarioName={profileTarget?.name ?? ""}
        runningEndpoints={runningEndpoints}
        onConfirm={() => {
          if (profileTarget) {
            startProfiling(workload.id, profileTarget.id);
          }
        }}
      />

      <StageProgressDialog workloadName={workload.name} active={activeStage} />
    </div>
  );
}
