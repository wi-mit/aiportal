"use client";

import KeyValueRow from "@/components/common/key-value-row";
import SectionCard from "@/components/common/section-card";
import CopyInline from "@/components/main/infrastructure/gpu-instances/details/shared/copy-inline";
import { getCompartmentLabel } from "@/components/main/compute/lib/compartments";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { appBrandOutlineButtonClass } from "@/components/common/app-button-classes";
import { useTranslations } from "next-intl";
import type { ManagedAiEndpoint, ManagedAiRepository, ManagedAiWorkload } from "../../../lib/types";
import { EndpointStatusBadge, useFormatDateTime } from "../../../shared/status-badges";
import type { ManagedAiEndpointDetailsTab } from "../types";

interface OverviewTabProps {
  endpoint: ManagedAiEndpoint;
  workload: ManagedAiWorkload;
  repository?: ManagedAiRepository;
  onNavigateTab: (tab: ManagedAiEndpointDetailsTab) => void;
}

export default function ManagedAiEndpointOverviewTab({
  endpoint,
  workload,
  repository,
  onNavigateTab,
}: OverviewTabProps) {
  const t = useTranslations("aiModels.managedAi.endpointDetail.overview");
  const formatDate = useFormatDateTime();

  const recentTests = endpoint.interactions > 0;

  return (
    <div className="grid gap-6 pb-8 lg:grid-cols-2">
      <SectionCard title={t("deploymentInfoTitle")}>
        <div className="space-y-2">
          <KeyValueRow label={t("endpointName")} value={endpoint.name} />
          <KeyValueRow label={t("workload")} value={workload.name} />
          <KeyValueRow label={t("scenario")} value={endpoint.scenarioName} />
          <KeyValueRow label={t("resourceId")} value={endpoint.id} />
          <KeyValueRow
            label={t("repository")}
            value={repository ? `${repository.name} @ ${repository.branch}` : "—"}
          />
          <KeyValueRow label={t("version")} value={workload.version} />
          <KeyValueRow
            label={t("compartment")}
            value={getCompartmentLabel(endpoint.compartmentId)}
          />
          <KeyValueRow
            label={t("status")}
            value={<EndpointStatusBadge status={endpoint.status} />}
          />
          <KeyValueRow label={t("created")} value={formatDate(endpoint.createdAt)} />
          <KeyValueRow label={t("updated")} value={formatDate(endpoint.updatedAt ?? endpoint.createdAt)} />
        </div>
      </SectionCard>

      <SectionCard title={t("accessTitle")}>
        <div className="space-y-3">
          <KeyValueRow
            label={t("endpointUrl")}
            value={
              <CopyInline value={endpoint.endpointUrl} label={t("endpointUrl")} />
            }
          />
          <KeyValueRow label={t("authType")} value={t("authBearer")} />
          <KeyValueRow label={t("localNotice")} value={t("localNoticeValue")} />
          <OverviewAccessActions onNavigateTab={onNavigateTab} endpoint={endpoint} />
        </div>
      </SectionCard>

      <SectionCard title={t("activityTitle")} className="lg:col-span-2">
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          <KeyValueRow label={t("lastActivity")} value={formatDate(endpoint.lastActivityAt ?? endpoint.createdAt)} />
          <KeyValueRow label={t("interactions")} value={String(endpoint.interactions)} />
          <KeyValueRow
            label={t("lastSuccess")}
            value={recentTests ? t("recordedInPortal") : t("noneYet")}
          />
          <KeyValueRow label={t("profiling")} value={
            <Link
              href={`/ai-models/managed-ai/workloads/${workload.id}`}
              className="text-brand-emphasis hover:underline"
            >
              {t("viewWorkload")}
            </Link>
          } />
        </div>
      </SectionCard>
    </div>
  );
}

function OverviewAccessActions({
  onNavigateTab,
  endpoint,
}: {
  onNavigateTab: (tab: ManagedAiEndpointDetailsTab) => void;
  endpoint: ManagedAiEndpoint;
}) {
  const t = useTranslations("aiModels.managedAi.endpointDetail.overview");
  return (
    <div className="flex flex-wrap gap-2 pt-2">
      <Button
        type="button"
        variant="outline"
        className={appBrandOutlineButtonClass}
        onClick={() => onNavigateTab("api-access")}
      >
        {t("viewApiAccess")}
      </Button>
      {endpoint.status === "running" ? (
        <Button
          type="button"
          variant="outline"
          className={appBrandOutlineButtonClass}
          onClick={() => onNavigateTab("playground")}
        >
          {t("openPlayground")}
        </Button>
      ) : null}
    </div>
  );
}