"use client";

import SectionCard from "@/components/common/section-card";
import { Badge } from "@/components/ui/badge";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ChevronDownIcon, ShieldCheckIcon } from "@/icons";
import InboundRulesTable from "../shared/inbound-rules-table";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import { useState } from "react";
import {
  getConnectionMethod,
  getSecurityGroupsForNetwork,
  getSubnetById,
  getVpcById,
  resolvePublicIpMode,
} from "../../lib/network-configuration";
import {
  resolvePrivateIpDisplay,
  resolvePublicIpDisplay,
} from "../../lib/instance-access";
import { MOCK_ORGANIZATION } from "../../mock/catalog";
import type { GpuInstanceRecord, SecurityGroupOption } from "../../mock/types";
import { getPrimaryVcnCidr } from "@/components/main/infrastructure/network/lib/vcn-cidr";
import DetailPairGrid from "../shared/detail-pair-grid";
import CopyInline from "../shared/copy-inline";

interface NetworkingTabProps {
  record: GpuInstanceRecord;
  securityGroups: SecurityGroupOption[];
}

export default function NetworkingTab({ record, securityGroups }: NetworkingTabProps) {
  const t = useTranslations("gpuInstances.details.networking");
  const [rulesOpen, setRulesOpen] = useState(true);

  const vpc = getVpcById(record.form.vpcId);
  const subnet = getSubnetById(record.form.subnetId);
  const group = securityGroups.find((g) => g.id === record.form.securityGroupId);
  const connection = getConnectionMethod(record.form, securityGroups);
  const publicMode = resolvePublicIpMode(record.form);
  const privateIp = resolvePrivateIpDisplay(record);
  const publicIp = resolvePublicIpDisplay(record);

  const orgGroups = getSecurityGroupsForNetwork(
    MOCK_ORGANIZATION.id,
    record.form.vpcId,
    securityGroups,
  );

  return (
    <div className="space-y-6">
      <SectionCard title={t("overview.title")} description={t("overview.description")}>
        <DetailPairGrid
          pairs={[
            {
              label: t("fields.vpc"),
              value: vpc
                ? `${vpc.displayName} (${getPrimaryVcnCidr(vpc)})`
                : record.form.vpcId,
            },
            { label: t("fields.subnet"), value: subnet ? `${subnet.displayName} · ${subnet.cidr}` : record.form.subnetId },
            {
              label: t("fields.privateIp"),
              value:
                privateIp === "pending" ? (
                  t("values.pending")
                ) : (
                  <CopyInline value={privateIp} label={t("copyPrivate")} />
                ),
            },
            {
              label: t("fields.publicIp"),
              value:
                publicIp === "not_configured"
                  ? t("values.none")
                  : publicIp === "pending"
                    ? t("values.pending")
                    : <CopyInline value={publicIp} label={t("copyPublic")} />,
            },
            {
              label: t("fields.publicMode"),
              value: t(`publicMode.${publicMode}`),
            },
            {
              label: t("fields.securityGroup"),
              value: group?.name ?? record.form.securityGroupId,
            },
            { label: t("fields.sshReachability"), value: t(`connection.${connection}`) },
          ]}
        />
      </SectionCard>

      <SectionCard title={t("securityGroup.title")}>
        <Collapsible open={rulesOpen} onOpenChange={setRulesOpen}>
          <CollapsibleTrigger
            className={cn(
              "flex w-full items-center justify-between gap-2 rounded-md border border-gray-200 px-3 py-2 text-start text-sm font-medium text-gray-800 dark:border-gray-700 dark:text-white/90",
            )}
          >
            <span className="inline-flex items-center gap-2">
              <ShieldCheckIcon className="size-4 text-brand-emphasis-muted" />
              {group?.name ?? t("securityGroup.unknown")}
            </span>
            <ChevronDownIcon
              className={cn("size-4 transition-transform", rulesOpen && "rotate-180")}
            />
          </CollapsibleTrigger>
          <CollapsibleContent className="mt-3">
            <p className="mb-3 text-muted-foreground-xs">
              {group?.description ?? t("securityGroup.noDescription")}
            </p>
            <InboundRulesTable rules={group?.inboundRules ?? []} />
            {group?.outboundSummary ? (
              <p className="mt-3 text-muted-foreground-xs">
                {t("rules.outbound")}: {group.outboundSummary}
              </p>
            ) : null}
          </CollapsibleContent>
        </Collapsible>
      </SectionCard>

      <SectionCard title={t("availableGroups.title")} description={t("availableGroups.description")}>
        <ul className="space-y-2">
          {orgGroups.map((g) => (
            <li
              key={g.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-gray-200 px-3 py-2 dark:border-gray-800"
            >
              <span className="text-sm font-medium text-gray-800 dark:text-white/90">{g.name}</span>
              {g.id === record.form.securityGroupId ? (
                <Badge variant="light" color="primary">
                  {t("availableGroups.selected")}
                </Badge>
              ) : null}
            </li>
          ))}
        </ul>
      </SectionCard>
    </div>
  );
}