"use client";

import KeyValueRow from "@/components/common/key-value-row";
import SectionCard from "@/components/common/section-card";
import CopyInline from "@/components/main/infrastructure/gpu-instances/details/shared/copy-inline";
import DemoApiAccessPanel from "@/components/main/ai-models/shared/demo-api-key/demo-api-access-panel";
import { Button } from "@/components/ui/button";
import { HARNESS_CATALOG } from "@/components/main/paas-journeys/mock/harness-catalog";
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { useHarnessDeploymentsStore } from "../../hooks/use-harness-deployments-store";
import type { HarnessDeploymentRecord } from "../../mock/types";
import HarnessStatusBadge from "../../shared/harness-status-badge";

interface HarnessApiAccessTabProps {
  record: HarnessDeploymentRecord;
  onNavigatePlayground: () => void;
}

export default function HarnessApiAccessTab({
  record,
  onNavigatePlayground,
}: HarnessApiAccessTabProps) {
  const t = useTranslations("aiModels.modelServing.harness.details.apiAccess");
  const tWizard = useTranslations("aiModels.modelServing.harness.wizard");
  const tTypes = useTranslations("aiModels.modelServing.harness.types");
  const { appendHarnessLifecycleEvent } = useHarnessDeploymentsStore();
  const harness = HARNESS_CATALOG.find((h) => h.id === record.harnessId);
  const harnessLabel = harness ? tTypes(harness.nameKey) : record.harnessId;
  const authLabel =
    record.authMode === "api-key"
      ? tWizard("auth.modes.api-key.title")
      : record.authMode === "local"
        ? tWizard("auth.modes.local.title")
        : record.authMode.toUpperCase();

  const isLocalHost = record.endpointUrl.includes(".local");

  return (
    <div className="space-y-6 pb-8">
      <SectionCard title={t("endpointTitle")} description={t("endpointSubtitle")}>
        <div className="space-y-3">
          <KeyValueRow label={t("harness")} value={harnessLabel} />
          <KeyValueRow
            label={t("endpointUrl")}
            value={<CopyInline value={record.endpointUrl} label={t("endpointUrl")} />}
          />
          <KeyValueRow label={t("host")} value={record.fqdn ?? "—"} />
          <KeyValueRow label={t("port")} value={String(record.port)} />
          <KeyValueRow
            label={t("endpointStatus")}
            value={<HarnessStatusBadge status={record.status} />}
          />
          <KeyValueRow label={t("authMethod")} value={authLabel} />
          {isLocalHost ? (
            <p className="text-muted-foreground-xs">{t("illustrativeEndpoint")}</p>
          ) : null}
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button type="button" variant="brand" size="sm" onClick={onNavigatePlayground}>
            {t("openPlayground")}
          </Button>
          {!isLocalHost ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              nativeButton={false}
              render={<Link href={record.endpointUrl} target="_blank" rel="noreferrer" />}
            >
              {t("openApplication")}
            </Button>
          ) : null}
        </div>
      </SectionCard>

      {record.authMode === "api-key" ? (
        <DemoApiAccessPanel
          resourceType="agentic-harness"
          deploymentId={record.id}
          deploymentName={record.name}
          authMethodLabel={authLabel}
          onKeyGenerated={() =>
            appendHarnessLifecycleEvent(record.id, {
              category: "configuration",
              title: "API key generated",
              description: "Harness playground credential registered (tenant scope).",
              status: "success",
              createdAt: new Date().toISOString(),
            })
          }
          onKeyRevoked={() =>
            appendHarnessLifecycleEvent(record.id, {
              category: "configuration",
              title: "API key revoked",
              description: "Harness playground will reject this credential.",
              status: "warning",
              createdAt: new Date().toISOString(),
            })
          }
        />
      ) : (
        <SectionCard title={t("accessLimitTitle")} description={t("accessLimitBody")}>
          <p className="text-sm text-muted-foreground-sm">{t("accessLimitBody")}</p>
        </SectionCard>
      )}
    </div>
  );
}