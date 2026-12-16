"use client";

import KeyValueRow from "@/components/common/key-value-row";
import SectionCard from "@/components/common/section-card";
import CopyInline from "@/components/main/infrastructure/gpu-instances/details/shared/copy-inline";
import { useTranslations } from "next-intl";
import { getModelById } from "../../../mock/catalog";
import {
  resolveDeploymentBaseUrl,
  resolveInferenceApiUrl,
} from "../../lib/deployment-endpoints";
import type { ModelDeploymentRecord, ModelEndpointRecord } from "../../mock/types";
import DeploymentStatusBadge from "../../shared/deployment-status-badge";
import DeploymentApiExamplesPanel from "../deployment-api-examples-panel";
import DeploymentConnectionOutput from "../deployment-connection-output";

interface ApiAccessTabProps {
  deployment: ModelDeploymentRecord;
  endpoint?: ModelEndpointRecord;
}

export default function DeploymentApiAccessTab({ deployment, endpoint }: ApiAccessTabProps) {
  const t = useTranslations("aiModels.deployments.details.apiAccess");
  const model = getModelById(deployment.modelId);

  const baseUrl = resolveDeploymentBaseUrl(deployment, endpoint);
  const inferenceUrl = resolveInferenceApiUrl(deployment, endpoint);
  const showEndpointNotice = Boolean(baseUrl) && deployment.status !== "running";

  if (!model) {
    return (
      <SectionCard title={t("title")}>
        <p className="text-sm text-gray-600">{t("modelMissing")}</p>
      </SectionCard>
    );
  }

  return (
    <div className="space-y-6 pb-8">
      <SectionCard title={t("inferenceTitle")} description={t("inferenceSubtitle")}>
        <div className="space-y-3">
          <KeyValueRow
            label={t("endpointUrl")}
            value={
              inferenceUrl ? (
                <CopyInline value={inferenceUrl} label={t("endpointUrl")} />
              ) : (
                "—"
              )
            }
          />
          <KeyValueRow label={t("method")} value="POST" />
          <KeyValueRow label={t("requestType")} value={model.apiInterface} />
          <KeyValueRow label={t("authMethod")} value={t("authBearer")} />
          <KeyValueRow
            label={t("endpointStatus")}
            value={<DeploymentStatusBadge status={deployment.status} />}
          />
          {showEndpointNotice ? (
            <p className="text-muted-foreground-xs">{t("illustrativeNotice")}</p>
          ) : null}
        </div>
      </SectionCard>

      <DeploymentConnectionOutput deployment={deployment} endpoint={endpoint} />

      <DeploymentApiExamplesPanel deployment={deployment} endpoint={endpoint} />
    </div>
  );
}