"use client";

import SectionCard from "@/components/common/section-card";
import CopyInline from "@/components/main/infrastructure/gpu-instances/details/shared/copy-inline";
import DetailPairGrid from "@/components/main/infrastructure/gpu-instances/details/shared/detail-pair-grid";
import { getSubnetsForVpc } from "@/components/main/infrastructure/gpu-instances/lib/network-configuration";
import { useNetworkStore } from "@/components/main/infrastructure/network/hooks/use-network-store";
import { HARNESS_CATALOG } from "@/components/main/paas-journeys/mock/harness-catalog";
import { DEMO_REGION_ID } from "@/lib/demo-tenancy";
import { useFormatter, useTranslations } from "next-intl";
import type { HarnessDeploymentRecord } from "../mock/types";
import HarnessStatusBadge from "../shared/harness-status-badge";

export default function HarnessOverviewTab({ record }: { record: HarnessDeploymentRecord }) {
  const t = useTranslations("aiModels.modelServing.harness.details");
  const tHarness = useTranslations("aiModels.modelServing.harness.types");
  const tWizard = useTranslations("aiModels.modelServing.harness.wizard");
  const tNet = useTranslations("paasJourneys.networking");
  const { vcns } = useNetworkStore();
  const format = useFormatter();
  const vcnLabel = record.vcnId
    ? (vcns.find((v) => v.id === record.vcnId)?.displayName ?? record.vcnId)
    : undefined;
  const subnetLabel = record.vcnId && record.subnetId
    ? (getSubnetsForVpc(record.vcnId, DEMO_REGION_ID).find((s) => s.id === record.subnetId)
        ?.displayName ?? record.subnetId)
    : undefined;
  const harness = HARNESS_CATALOG.find((h) => h.id === record.harnessId);
  const created = format.dateTime(new Date(record.createdAt), {
    dateStyle: "short",
    timeStyle: "short",
  });

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <SectionCard title={t("overview.endpointDetails")}>
          <DetailPairGrid
            pairs={[
              { label: t("resourceId"), value: <CopyInline value={record.id} /> },
              {
                label: t("overview.harness"),
                value: harness ? tHarness(harness.nameKey) : record.harnessId,
              },
              { label: t("overview.compartment"), value: record.compartmentLabel },
              {
                label: t("overview.status"),
                value: <HarnessStatusBadge status={record.status} />,
              },
              {
                label: t("overview.endpointUrl"),
                value: <CopyInline value={record.endpointUrl} />,
              },
              { label: t("overview.host"), value: record.fqdn ?? "—" },
              { label: t("overview.port"), value: String(record.port) },
              ...(vcnLabel
                ? [{ label: tNet("vcn"), value: vcnLabel }]
                : []),
              ...(subnetLabel
                ? [{ label: tNet("subnet"), value: subnetLabel }]
                : []),
              {
                label: t("overview.auth"),
                value: tWizard(`auth.modes.${record.authMode}.title`),
              },
              {
                label: t("overview.profileSessions"),
                value: String(record.profileSessionCount ?? 0),
              },
              { label: t("overview.created"), value: created },
            ]}
          />
        </SectionCard>

        <SectionCard title={t("overview.accessTags")}>
          <DetailPairGrid
            pairs={[
              {
                label: t("overview.securityGroup"),
                value: record.securityGroupId?.trim() || t("overview.notSet"),
              },
              {
                label: t("overview.tags"),
                value: record.tags?.length ? record.tags.join(", ") : t("overview.notSet"),
              },
              ...(record.strategy
                ? [
                    {
                      label: tWizard("strategy"),
                      value: tWizard(`strategies.${record.strategy}`),
                    },
                  ]
                : []),
              ...(record.profilingMode
                ? [
                    {
                      label: tWizard("schedule.mode"),
                      value: tWizard(`schedule.modes.${record.profilingMode}`),
                    },
                  ]
                : []),
            ]}
          />
        </SectionCard>
      </div>
    </div>
  );
}