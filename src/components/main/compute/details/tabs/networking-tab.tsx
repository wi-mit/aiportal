"use client";

import SectionCard from "@/components/common/section-card";
import { useTranslations } from "next-intl";
import { useNetworkStore } from "@/components/main/infrastructure/network/hooks/use-network-store";
import { getPrimaryVcnCidr } from "@/components/main/infrastructure/network/lib/vcn-cidr";
import type { ComputeInstanceRecord } from "../../mock/types";
import DetailPairGrid from "../shared/detail-pair-grid";
import CopyInline from "../shared/copy-inline";

interface NetworkingTabProps {
  record: ComputeInstanceRecord;
}

export default function NetworkingTab({ record }: NetworkingTabProps) {
  const t = useTranslations("compute.details.networking");
  const { getVcn, subnets } = useNetworkStore();
  const vpc = getVcn(record.network.vpcId);
  const subnet = subnets.find((s) => s.id === record.network.subnetId);

  return (
    <div className="space-y-6">
      <SectionCard title={t("overview.title")} description={t("overview.description")}>
        <DetailPairGrid
          pairs={[
            {
              label: t("fields.vcn"),
              value: vpc
                ? `${vpc.displayName} (${getPrimaryVcnCidr(vpc)})`
                : record.network.vpcId,
            },
            {
              label: t("fields.subnet"),
              value: subnet
                ? `${subnet.displayName} · ${subnet.cidr}`
                : record.network.subnetId,
            },
            ...(record.network.subnetOcid
              ? [{ label: t("fields.subnetOcid"), value: <CopyInline value={record.network.subnetOcid} /> }]
              : []),
            {
              label: t("fields.privateIp"),
              value: record.network.privateIpv4 ? (
                <CopyInline value={record.network.privateIpv4} label={t("copyPrivate")} />
              ) : (
                t("values.pending")
              ),
            },
            {
              label: t("fields.publicIp"),
              value: record.network.publicIpv4 ? (
                <CopyInline value={record.network.publicIpv4} label={t("copyPublic")} />
              ) : (
                t("values.none")
              ),
            },
            {
              label: t("fields.privateDns"),
              value: record.network.privateDnsEnabled ? t("values.enabled") : t("values.disabled"),
            },
            { label: t("fields.fqdn"), value: record.network.fqdn ?? "—" },
            {
              label: t("fields.nsg"),
              value:
                record.network.nsgIds.length > 0
                  ? String(record.network.nsgIds.length)
                  : t("values.none"),
            },
            { label: t("fields.vnic"), value: record.network.vnicName ?? "—" },
          ]}
        />
      </SectionCard>
    </div>
  );
}