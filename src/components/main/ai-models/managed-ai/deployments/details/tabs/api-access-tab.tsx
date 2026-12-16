"use client";

import KeyValueRow from "@/components/common/key-value-row";
import SectionCard from "@/components/common/section-card";
import CopyInline from "@/components/main/infrastructure/gpu-instances/details/shared/copy-inline";
import { useDemoDeploymentApiKey } from "@/components/main/ai-models/shared/demo-api-key/use-demo-deployment-api-key";
import { Badge } from "@/components/ui/badge";
import { appWizardMetaBadgeProps } from "@/components/common/app-badge-classes";
import { useTranslations } from "next-intl";
import type { ManagedAiEndpoint } from "../../../lib/types";
import { EndpointStatusBadge } from "../../../shared/status-badges";

interface ApiAccessTabProps {
  endpoint: ManagedAiEndpoint;
}

export default function ManagedAiEndpointApiAccessTab({ endpoint }: ApiAccessTabProps) {
  const t = useTranslations("aiModels.managedAi.endpointDetail.apiAccess");
  const { registration, hasActiveKey } = useDemoDeploymentApiKey("managed-ai", endpoint.id);

  return (
    <div className="space-y-6 pb-8">
      <SectionCard title={t("title")} description={t("subtitle")}>
        <ApiAccessRows endpoint={endpoint} />
      </SectionCard>

      <SectionCard title={t("keysTitle")} description={t("keysSubtitle")}>
        {hasActiveKey && registration ? (
          <div className="space-y-2 text-sm">
            <KeyValueRow label={t("fingerprint")} value={registration.fingerprint} />
            <KeyValueRow
              label={t("status")}
              value={
                <Badge {...appWizardMetaBadgeProps}>
                  {registration.status}
                </Badge>
              }
            />
            <KeyValueRow label={t("created")} value={registration.createdAt} />
            <p className="text-muted-foreground-xs">{t("oneTimeSecret")}</p>
          </div>
        ) : (
          <p className="text-muted-foreground-sm">{t("noKey")}</p>
        )}
      </SectionCard>
    </div>
  );
}

function ApiAccessRows({ endpoint }: { endpoint: ManagedAiEndpoint }) {
  const t = useTranslations("aiModels.managedAi.endpointDetail.apiAccess");
  return (
    <div className="space-y-2">
      <KeyValueRow
        label={t("endpointUrl")}
        value={<CopyInline value={endpoint.endpointUrl} label={t("endpointUrl")} />}
      />
      <KeyValueRow label={t("method")} value="POST" />
      <KeyValueRow label={t("authType")} value={t("authBearer")} />
      <KeyValueRow
        label={t("status")}
        value={<EndpointStatusBadge status={endpoint.status} />}
      />
      <p className="text-muted-foreground-xs">{t("illustrativeNotice")}</p>
    </div>
  );
}