"use client";

import SectionCard from "@/components/common/section-card";
import DetailPairGrid from "@/components/main/infrastructure/gpu-instances/details/shared/detail-pair-grid";
import { deploymentWizardNestedSectionCardClassName } from "../deployment-wizard-section";
import { Checkbox } from "@/components/ui/checkbox";
import { FieldError } from "@/components/ui/field";
import { getModelById } from "../../../lib/model-registry";
import { getComputePlan } from "../../mock/compute-plans";
import { SEED_PROJECTS } from "../../../projects/mock/seed";
import { buildDeploymentConfigJson } from "@/components/main/paas-journeys/lib/build-deployment-config-json";
import { getDeploymentScalePreset } from "@/components/main/paas-journeys/mock/deployment-scale-presets";
import type { DeploymentWizardSchema } from "../../lib/schema";
import { useTranslations } from "next-intl";
import { useFormContext } from "react-hook-form";

export default function DeploymentReviewStep() {
  const t = useTranslations("aiModels.deployments.wizard.review");
  const tKind = useTranslations("paasJourneys.principals.kind");
  const tCompute = useTranslations("aiModels.deployments.wizard.compute");
  const { watch, setValue, formState } = useFormContext<DeploymentWizardSchema>();
  const values = watch();
  const model = values.modelId ? getModelById(values.modelId) : undefined;
  const plan = values.computePlanId ? getComputePlan(values.computePlanId) : undefined;
  const workspace =
    SEED_PROJECTS.find((p) => p.id === values.workspaceId)?.workspaceName ?? "—";
  const scale = getDeploymentScalePreset(values.deploymentScaleIndex);
  const principals = values.apiKeyPrincipals ?? [];
  const tags = values.tags ?? [];

  const pairs = [
    { label: t("name"), value: values.displayName || "—" },
    { label: t("endpointName"), value: values.endpointName || "—" },
    { label: t("workspace"), value: workspace },
    { label: t("model"), value: model?.name ?? values.modelId ?? "—" },
    {
      label: t("gpu"),
      value: plan ? `${values.gpuQuantity}× ${plan.gpuModel}` : "—",
    },
    { label: t("replicas"), value: String(values.initialReplicas) },
    {
      label: t("inferenceMode"),
      value: tCompute(values.inferenceMode === "batch" ? "batch" : "streaming"),
    },
    { label: t("temperature"), value: String(values.temperature) },
    { label: t("scale"), value: `${scale.index + 1} · ${scale.label}` },
    { label: t("fqdn"), value: values.fqdn?.trim() || "—" },
    { label: t("port"), value: String(values.servicePort ?? 443) },
    { label: t("vcn"), value: values.vcnId?.trim() || "—" },
    { label: t("subnet"), value: values.subnetId?.trim() || "—" },
    { label: t("securityGroup"), value: values.securityGroupId || "—" },
    {
      label: t("apiKeyPrincipals"),
      value:
        principals.length > 0
          ? principals.map((p) => `${tKind(p.kind)}: ${p.label}`).join(", ")
          : "—",
    },
    { label: t("tags"), value: tags.length > 0 ? tags.join(", ") : "—" },
    {
      label: t("hfToken"),
      value: values.huggingFaceToken?.trim() ? t("hfTokenSet") : t("hfTokenUnset"),
    },
  ];

  const configJson = buildDeploymentConfigJson({
    endpointName: values.endpointName,
    compartmentId: values.workspaceId,
    modelId: values.modelId,
    modelVersion: values.modelVersion,
    replicas: values.initialReplicas,
    inferenceMode: values.inferenceMode,
    temperature: values.temperature,
    deploymentScaleIndex: values.deploymentScaleIndex,
    fqdn: values.fqdn,
    port: values.servicePort,
    vcnId: values.vcnId,
    subnetId: values.subnetId,
    securityGroupId: values.securityGroupId,
    apiKeyPrincipals: principals,
    tags,
  });

  return (
    <div className="space-y-4">
      <SectionCard
        title={t("summaryTitle")}
        compact
        className={deploymentWizardNestedSectionCardClassName}
      >
        <DetailPairGrid pairs={pairs} />
      </SectionCard>
      <SectionCard
        title={t("configJsonTitle")}
        description={t("configJsonHint")}
        compact
        className={deploymentWizardNestedSectionCardClassName}
      >
        <pre className="max-h-80 overflow-auto rounded-md border border-gray-200 bg-gray-50 p-3 font-mono text-xs text-gray-800 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200">
          {configJson}
        </pre>
      </SectionCard>
      <div className="space-y-2">
        <label className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300">
          <Checkbox
            checked={Boolean(values.confirmTerms)}
            onCheckedChange={(v) => {
              setValue("confirmTerms", Boolean(v), { shouldValidate: true });
            }}
            aria-invalid={formState.errors.confirmTerms ? "true" : undefined}
          />
          <span>{t("confirmTerms")}</span>
        </label>
        <FieldError errors={[formState.errors.confirmTerms]} />
      </div>
    </div>
  );
}
