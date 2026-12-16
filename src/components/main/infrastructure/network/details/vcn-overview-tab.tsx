"use client";

import type { ReactNode } from "react";
import SectionCard from "@/components/common/section-card";
import DetailPairGrid from "@/components/main/infrastructure/gpu-instances/details/shared/detail-pair-grid";
import CopyInline from "@/components/main/infrastructure/gpu-instances/details/shared/copy-inline";
import { getCompartmentLabel } from "@/components/main/compute/lib/compartments";
import {
  GlobeIcon,
  LayerIcon,
  LockIcon,
  ServerIcon,
  ShieldCheckIcon,
  TableIcon,
} from "@/icons";
import { useFormatter, useTranslations } from "next-intl";
import type { VcnRecord } from "../mock/types";
import { formatVcnCidrDisplay } from "../lib/vcn-cidr";
import VcnStatusBadge from "../shared/vcn-status-badge";
import VcnResourceNavCard from "../shared/vcn-resource-nav-card";

export type VcnDetailsTab =
  | "overview"
  | "subnets"
  | "dhcp"
  | "gateways"
  | "routeTables"
  | "securityLists"
  | "nsgs";

interface VcnOverviewTabProps {
  vcn: VcnRecord;
  subnetCount: number;
  gatewayCount: number;
  routeTableCount: number;
  securityListCount: number;
  nsgCount: number;
  hasDhcp: boolean;
  onNavigateTab: (tab: VcnDetailsTab) => void;
}

export default function VcnOverviewTab({
  vcn,
  subnetCount,
  gatewayCount,
  routeTableCount,
  securityListCount,
  nsgCount,
  hasDhcp,
  onNavigateTab,
}: VcnOverviewTabProps) {
  const t = useTranslations("network.details");
  const format = useFormatter();

  const created = format.dateTime(new Date(vcn.createdAt), {
    dateStyle: "short",
    timeStyle: "short",
  });

  const resourceTiles: {
    tab: VcnDetailsTab;
    icon: ReactNode;
    label: string;
    count: number;
  }[] = [
    {
      tab: "subnets",
      icon: <LayerIcon className="size-5" />,
      label: t("tabs.subnets"),
      count: subnetCount,
    },
    {
      tab: "gateways",
      icon: <GlobeIcon className="size-5" />,
      label: t("tabs.gateways"),
      count: gatewayCount,
    },
    {
      tab: "routeTables",
      icon: <TableIcon className="size-5" />,
      label: t("tabs.routeTables"),
      count: routeTableCount,
    },
    {
      tab: "securityLists",
      icon: <LockIcon className="size-5" />,
      label: t("tabs.securityLists"),
      count: securityListCount,
    },
    {
      tab: "nsgs",
      icon: <ShieldCheckIcon className="size-5" />,
      label: t("tabs.nsgs"),
      count: nsgCount,
    },
    ...(hasDhcp
      ? [
          {
            tab: "dhcp" as const,
            icon: <ServerIcon className="size-5" />,
            label: t("tabs.dhcp"),
            count: 1,
          },
        ]
      : []),
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <SectionCard title={t("overview.vcnDetails")}>
          <DetailPairGrid
            pairs={[
              { label: t("resourceId"), value: <CopyInline value={vcn.id} /> },
              {
                label: t("compartment"),
                value: getCompartmentLabel(vcn.compartmentId),
              },
              { label: t("cidr"), value: formatVcnCidrDisplay(vcn) },
              { label: t("networkingType"), value: t("networkingTypeVcn") },
              {
                label: t("overview.state"),
                value: <VcnStatusBadge status={vcn.lifecycleStatus} />,
              },
              { label: t("created"), value: created },
            ]}
          />
        </SectionCard>

        <SectionCard title={t("overview.dns")}>
          <DetailPairGrid
            pairs={[
              {
                label: t("dnsHostnames"),
                value: vcn.dnsHostnamesEnabled ? t("enabled") : t("disabled"),
              },
              { label: t("dnsDomain"), value: vcn.dnsDomainName ?? "—" },
            ]}
          />
        </SectionCard>
      </div>

      <SectionCard
        title={t("overview.resourcesTitle")}
        description={t("overview.resourcesDescription")}
      >
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {resourceTiles.map((tile) => (
            <VcnResourceNavCard
              key={tile.tab}
              icon={tile.icon}
              label={tile.label}
              count={tile.count}
              countLabel={t("overview.resourceCount", { count: tile.count })}
              actionLabel={t("overview.viewTab")}
              onClick={() => onNavigateTab(tile.tab)}
            />
          ))}
        </div>
      </SectionCard>
    </div>
  );
}