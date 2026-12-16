"use client";

import {
  appPrimaryButtonClass,
} from "@/components/common/app-button-classes";
import ComponentCard from "@/components/common/component-card";
import DashboardPageHero from "@/components/common/dashboard-page-hero";
import VcnSubnetsTable from "./subnets-table";
import {
  VcnDhcpOverview,
  VcnGatewaysTable,
  VcnNsgsTable,
  VcnRouteTablesTable,
  VcnSecurityListsTable,
} from "./network-entities-tables";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";
import VcnOverviewTab, { type VcnDetailsTab } from "./vcn-overview-tab";
import { useNetworkStore } from "../hooks/use-network-store";
import { isPublicSubnetOptionEnabled } from "../lib/aiportal-network-policy";
import VcnDetailsTabActions from "./vcn-details-tab-actions";
import VcnEmptyState from "../shared/vcn-empty-state";
import VcnStatusBadge from "../shared/vcn-status-badge";

export default function VcnDetailsPage({ vcnId }: { vcnId: string }) {
  const t = useTranslations("network.details");
  const tList = useTranslations("network.listing");
  const tCommon = useTranslations("common");
  const [tab, setTab] = useState<VcnDetailsTab>("overview");
  const {
    getVcn,
    getDhcpForVcn,
    listSubnetsForVcn,
    listGatewaysForVcn,
    listRouteTablesForVcn,
    listSecurityListsForVcn,
    listNsgsForVcn,
    hydrated,
  } = useNetworkStore();

  const vcn = getVcn(vcnId);
  const regionId = vcn?.regionIds[0] ?? "aiportal-dso-dubai";
  const subnets = vcn ? listSubnetsForVcn(vcn.id, regionId) : [];
  const dhcp = vcn ? getDhcpForVcn(vcn.id) : undefined;
  const gateways = vcn ? listGatewaysForVcn(vcn.id) : [];
  const routeTables = vcn ? listRouteTablesForVcn(vcn.id) : [];
  const securityLists = vcn ? listSecurityListsForVcn(vcn.id) : [];
  const nsgs = vcn ? listNsgsForVcn(vcn.id) : [];

  if (!hydrated) {
    return null;
  }

  if (!vcn) {
    return (
      <div className="space-y-4">
        <p className="text-muted-foreground-sm">{t("notFound")}</p>
        <Link href="/infrastructure/network" className="text-sm font-medium text-brand-emphasis hover:underline">
          {t("backToListing")}
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <DashboardPageHero
        breadcrumbLabel={vcn.displayName}
        crumbs={[
          { label: tCommon("home"), href: "/" },
          { label: tList("title"), href: "/infrastructure/network" },
          { label: vcn.displayName },
        ]}
        title={vcn.displayName}
        subtitle={vcn.name}
        action={<VcnStatusBadge status={vcn.lifecycleStatus} />}
      />

      {vcn.lifecycleStatus === "PROVISIONING" ? (
        <div className="mb-4 flex flex-wrap items-center gap-3 rounded-md border border-brand-200 bg-brand-50 px-4 py-3 text-sm text-brand-900 dark:border-brand-500/30 dark:bg-brand-500/10 dark:text-brand-100">
          <span>{t("provisioningBanner")}</span>
          <Link
            href={`/infrastructure/network/${vcn.id}/provisioning`}
            className={appPrimaryButtonClass}
          >
            {t("viewProvisioning")}
          </Link>
        </div>
      ) : null}

      <Tabs value={tab} onValueChange={(value) => setTab(value as VcnDetailsTab)}>
        <TabsList variant="line">
          <TabsTrigger value="overview">{t("tabs.overview")}</TabsTrigger>
          <TabsTrigger value="subnets">{t("tabs.subnets")}</TabsTrigger>
          <TabsTrigger value="dhcp">{t("tabs.dhcp")}</TabsTrigger>
          <TabsTrigger value="gateways">{t("tabs.gateways")}</TabsTrigger>
          <TabsTrigger value="routeTables">{t("tabs.routeTables")}</TabsTrigger>
          <TabsTrigger value="securityLists">{t("tabs.securityLists")}</TabsTrigger>
          <TabsTrigger value="nsgs">{t("tabs.nsgs")}</TabsTrigger>
        </TabsList>
        <TabsContent value="overview" className="pt-4">
          <VcnOverviewTab
            vcn={vcn}
            subnetCount={subnets.length}
            gatewayCount={gateways.length}
            routeTableCount={routeTables.length}
            securityListCount={securityLists.length}
            nsgCount={nsgs.length}
            hasDhcp={Boolean(dhcp)}
            onNavigateTab={setTab}
          />
        </TabsContent>
        <TabsContent value="subnets" className="pt-4">
          <VcnDetailsTabActions
            vcnId={vcn.id}
            regionId={regionId}
            tab="subnets"
            securityLists={securityLists}
            routeTables={routeTables}
          />
          {subnets.length === 0 ? (
            <VcnEmptyState message={t("subnetsEmpty")} />
          ) : (
            <VcnSubnetsTable rows={subnets} securityLists={securityLists} />
          )}
          {!isPublicSubnetOptionEnabled() ? (
            <p className="mt-3 text-muted-foreground-xs">{t("subnetsPublicNote")}</p>
          ) : null}
        </TabsContent>
        <TabsContent value="dhcp" className="pt-4">
          {dhcp ? (
            <ComponentCard title={t("dhcp.title")}>
              <VcnDhcpOverview dhcp={dhcp} />
            </ComponentCard>
          ) : (
            <VcnEmptyState message={t("dhcp.empty")} />
          )}
        </TabsContent>
        <TabsContent value="gateways" className="pt-4">
          <p className="mb-3 text-muted-foreground-xs">{t("gateways.readOnlyNote")}</p>
          {gateways.length === 0 ? (
            <VcnEmptyState message={t("gateways.empty")} />
          ) : (
            <VcnGatewaysTable rows={gateways} />
          )}
        </TabsContent>
        <TabsContent value="routeTables" className="pt-4">
          <VcnDetailsTabActions
            vcnId={vcn.id}
            regionId={regionId}
            tab="routeTables"
            securityLists={securityLists}
            routeTables={routeTables}
            gateways={gateways}
          />
          {routeTables.length === 0 ? (
            <VcnEmptyState message={t("routeTables.empty")} />
          ) : (
            <VcnRouteTablesTable
              rows={routeTables}
              gateways={gateways}
              vcnId={vcn.id}
              editable
            />
          )}
          <p className="mt-3 text-muted-foreground-xs">{t("routeTables.serviceNote")}</p>
        </TabsContent>
        <TabsContent value="securityLists" className="pt-4">
          <VcnDetailsTabActions
            vcnId={vcn.id}
            regionId={regionId}
            tab="securityLists"
            securityLists={securityLists}
            routeTables={routeTables}
          />
          {securityLists.length === 0 ? (
            <VcnEmptyState message={t("securityLists.empty")} />
          ) : (
            <VcnSecurityListsTable
              rows={securityLists}
              vcnId={vcn.id}
              editable
            />
          )}
        </TabsContent>
        <TabsContent value="nsgs" className="pt-4">
          <VcnDetailsTabActions
            vcnId={vcn.id}
            regionId={regionId}
            tab="nsgs"
            securityLists={securityLists}
            routeTables={routeTables}
          />
          {nsgs.length === 0 ? (
            <VcnEmptyState message={t("nsgs.empty")} />
          ) : (
            <VcnNsgsTable rows={nsgs} vcnId={vcn.id} editable />
          )}
        </TabsContent>
      </Tabs>

      <p className="text-muted-foreground-xs">{tList("serviceNote")}</p>
    </div>
  );
}
