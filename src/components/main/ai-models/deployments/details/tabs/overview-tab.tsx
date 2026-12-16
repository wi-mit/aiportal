"use client";

import { appBrandOutlineButtonClass, appPrimaryButtonClass } from "@/components/common/app-button-classes";
import SectionCard from "@/components/common/section-card";
import DetailPairGrid from "@/components/main/infrastructure/gpu-instances/details/shared/detail-pair-grid";
import { Button } from "@/components/ui/button";
import { getDeploymentScalePreset } from "@/components/main/paas-journeys/mock/deployment-scale-presets";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { getModelById } from "../../../mock/catalog";
import { getComputePlan, getRegion } from "../../mock/compute-plans";
import { formatDeploymentModelVersion } from "../../lib/format-deployment-model-version";
import { resolveInferenceApiUrl } from "../../lib/deployment-endpoints";
import { resolveWorkspaceLabel } from "../../lib/deployment-workspace";
import type { ModelDeploymentRecord, ModelEndpointRecord } from "../../mock/types";
import DeploymentStatusBadge from "../../shared/deployment-status-badge";
import DeploymentApiExamplesPanel from "../deployment-api-examples-panel";
import DeploymentConnectionOutput from "../deployment-connection-output";
import type { DeploymentDetailsTab } from "../types";

interface OverviewTabProps {
  deployment: ModelDeploymentRecord;
  endpoint?: ModelEndpointRecord;
  onNavigateTab: (tab: DeploymentDetailsTab) => void;
}

function SummaryCard({
  label,
  value,
}: {
  label: string;
  value: ReactNode;
}) {
  return (
    <div className="rounded-md border border-gray-200 bg-gray-50 px-4 py-3 dark:border-gray-800 dark:bg-white/5">
      <p className="text-muted-foreground-xs">{label}</p>
      <div className="mt-1 text-sm font-semibold text-gray-800 dark:text-white/90">{value}</div>
    </div>
  );
}

export default function DeploymentOverviewTab({
  deployment,
  endpoint,
  onNavigateTab,
}: OverviewTabProps) {
  const t = useTranslations("aiModels.deployments.details.overview");
  const model = getModelById(deployment.modelId);
  const plan = getComputePlan(deployment.computePlanId);
  const region = getRegion(deployment.regionId);
  const scale = getDeploymentScalePreset(deployment.deploymentScaleIndex ?? 2);
  const workspace = resolveWorkspaceLabel(deployment);
  const inferenceUrl = resolveInferenceApiUrl(deployment, endpoint);
  const apiConfigured =
    deployment.apiKeySetup?.mode !== "later" ||
    (deployment.associatedApiKeyIds?.length ?? 0) > 0 ||
    (deployment.apiKeyPrincipals?.length ?? 0) > 0;

  const infoPairs = [
    { label: t("fields.deploymentName"), value: deployment.displayName ?? deployment.name },
    { label: t("fields.deploymentId"), value: deployment.id },
    { label: t("fields.endpointName"), value: deployment.endpointName },
    {
      label: t("fields.description"),
      value: deployment.description?.trim() || "—",
    },
    { label: t("fields.compartment"), value: workspace },
    { label: t("fields.model"), value: model?.name ?? deployment.modelId },
    {
      label: t("fields.modelVersion"),
      value: formatDeploymentModelVersion(deployment.modelVersion),
    },
    { label: t("fields.region"), value: region?.label ?? deployment.regionId },
    {
      label: t("fields.createdAt"),
      value: new Intl.DateTimeFormat(undefined, {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(new Date(deployment.createdAt)),
    },
    deployment.updatedAt
      ? {
          label: t("fields.updatedAt"),
          value: new Intl.DateTimeFormat(undefined, {
            dateStyle: "medium",
            timeStyle: "short",
          }).format(new Date(deployment.updatedAt)),
        }
      : null,
  ].filter(Boolean) as { label: string; value: React.ReactNode }[];

  const configPairs = [
    { label: t("fields.model"), value: model?.name ?? deployment.modelId },
    { label: t("fields.gpuNodeType"), value: plan?.name ?? "—" },
    { label: t("fields.gpuQuantity"), value: String(deployment.gpuQuantity) },
    {
      label: t("fields.replicas"),
      value: String(deployment.initialReplicas),
    },
    {
      label: t("fields.deploymentScale"),
      value: `${scale.label} (${scale.index + 1}/16)`,
    },
    {
      label: t("fields.temperature"),
      value: deployment.temperature != null ? String(deployment.temperature) : "—",
    },
    {
      label: t("fields.inferenceMode"),
      value:
        deployment.inferenceMode === "batch"
          ? t("values.batch")
          : t("values.streaming"),
    },
    { label: t("fields.maxTokens"), value: String(scale.maxTokens) },
    { label: t("fields.contextWindow"), value: String(scale.contextWindow) },
  ];

  const networkPairs = [
    {
      label: t("fields.requestedFqdn"),
      value: deployment.fqdn?.trim() || t("values.notConfigured"),
    },
    {
      label: t("fields.port"),
      value: deployment.servicePort ? String(deployment.servicePort) : "443",
    },
    { label: t("fields.vcn"), value: deployment.vcnId ?? t("values.notConfigured") },
    { label: t("fields.subnet"), value: deployment.subnetId ?? t("values.notConfigured") },
    {
      label: t("fields.securityGroup"),
      value: deployment.securityGroupId ?? t("values.notConfigured"),
    },
    {
      label: t("fields.inferenceEndpoint"),
      value: inferenceUrl || t("values.pendingEndpoint"),
    },
  ];

  return (
    <div className="space-y-6 pb-8">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          label={t("cards.status")}
          value={<DeploymentStatusBadge status={deployment.status} />}
        />
        <SummaryCard label={t("cards.model")} value={model?.name ?? deployment.modelId} />
        <SummaryCard label={t("cards.replicas")} value={String(deployment.initialReplicas)} />
        <SummaryCard
          label={t("cards.inferenceMode")}
          value={deployment.inferenceMode === "batch" ? t("values.batch") : t("values.streaming")}
        />
      </div>

      <SectionCard title={t("deploymentInfo")}>
        <DetailPairGrid pairs={infoPairs} />
      </SectionCard>

      <SectionCard title={t("modelConfiguration")}>
        <DetailPairGrid pairs={configPairs} />
        {model?.pricing?.illustrative ? (
          <p className="mt-3 text-muted-foreground-xs">{t("pricingNote")}</p>
        ) : null}
      </SectionCard>

      <SectionCard title={t("networkConfiguration")} description={t("networkNote")}>
        <DetailPairGrid pairs={networkPairs} />
      </SectionCard>

      <DeploymentConnectionOutput deployment={deployment} endpoint={endpoint} />

      <DeploymentApiExamplesPanel deployment={deployment} endpoint={endpoint} />

      <SectionCard title={t("readinessTitle")}>
        <ul className="space-y-2 text-sm text-gray-700 dark:text-gray-200">
          <li>{t("readiness.modelConfig")}</li>
          <li>
            {apiConfigured ? t("readiness.apiConfigured") : t("readiness.apiNotConfigured")}
          </li>
          <li>{t("readiness.runtime")}</li>
          <li>{t("readiness.connectivity")}</li>
        </ul>
      </SectionCard>

      <SectionCard title={t("quickActionsTitle")}>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="brand"
            className={appPrimaryButtonClass}
            onClick={() => onNavigateTab("playground")}
          >
            {t("quick.playground")}
          </Button>
          <Button
            type="button"
            variant="outline"
            className={appBrandOutlineButtonClass}
            onClick={() => onNavigateTab("api-access")}
          >
            {t("quick.apiAccess")}
          </Button>
          <Button
            type="button"
            variant="outline"
            className={appBrandOutlineButtonClass}
            onClick={() => onNavigateTab("monitoring")}
          >
            {t("quick.monitoring")}
          </Button>
        </div>
      </SectionCard>
    </div>
  );
}