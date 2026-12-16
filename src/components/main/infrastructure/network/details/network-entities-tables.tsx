"use client";

import {
  listingTableBodyCellClass,
  listingTableHeaderCellClass,
} from "@/components/common/listing/listing-classes";
import ListingStackedCell from "@/components/common/listing/listing-stacked-cell";
import ListingTableHeaderRow from "@/components/common/listing/listing-table-header-row";
import ListingTableShell from "@/components/common/listing/listing-table-shell";
import KeyValueRow from "@/components/common/key-value-row";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { appBrandOutlineButtonClass } from "@/components/common/app-button-classes";
import { canEditNetworkSecurityGroups, canEditRouteTables, canEditSecurityLists } from "../lib/aiportal-network-policy";
import SecurityResourceSheet from "./security-resource-sheet";
import RouteTableSheet from "./route-table-sheet";
import { useTranslations } from "next-intl";
import { useState, type ReactNode } from "react";
import type {
  DhcpOptionsRecord,
  GatewayRecord,
  NetworkSecurityGroupRecord,
  RouteTableRecord,
  SecurityListRecord,
} from "../mock/types";
import { isCustomDnsResolverEnabled } from "../lib/aiportal-network-policy";
import VcnStatusBadge from "../shared/vcn-status-badge";

function NameWithDefaultBadge({
  displayName,
  isDefault,
  defaultLabel,
}: {
  displayName: string;
  isDefault?: boolean;
  defaultLabel: string;
}): ReactNode {
  if (!isDefault) {
    return displayName;
  }
  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      {displayName}
      <Badge variant="light" color="info" size="sm">
        {defaultLabel}
      </Badge>
    </span>
  );
}

export function VcnDhcpOverview({ dhcp }: { dhcp: DhcpOptionsRecord }) {
  const t = useTranslations("network.details.dhcp");

  const resolverLabel =
    dhcp.resolverType === "internet-and-vcn"
      ? t("resolverInternetVcn")
      : t("resolverCustom");

  return (
    <div className="space-y-1">
      <KeyValueRow label={t("resolver")} value={resolverLabel} />
      <KeyValueRow
        label={t("customResolver")}
        value={
          isCustomDnsResolverEnabled()
            ? (dhcp.customDnsServers?.join(", ") ?? t("notConfigured"))
            : t("earlyAccessGreyed")
        }
      />
      <KeyValueRow label={t("searchDomainType")} value={t(`searchDomain.${dhcp.searchDomainType}`)} />
      {dhcp.searchDomainType === "custom" && dhcp.customSearchDomain ? (
        <KeyValueRow label={t("customSearchDomain")} value={dhcp.customSearchDomain} />
      ) : null}
      {dhcp.readOnly ? (
        <p className="pt-2 text-muted-foreground-xs">{t("readOnlyNote")}</p>
      ) : null}
    </div>
  );
}

export function VcnGatewaysTable({ rows }: { rows: GatewayRecord[] }) {
  const t = useTranslations("network.details.gateways");

  return (
    <ListingTableShell>
      <Table>
        <ListingTableHeaderRow>
          <TableCell isHeader className={listingTableHeaderCellClass}>
            {t("name")}
          </TableCell>
          <TableCell isHeader className={listingTableHeaderCellClass}>
            {t("type")}
          </TableCell>
          <TableCell isHeader className={listingTableHeaderCellClass}>
            {t("details")}
          </TableCell>
          <TableCell isHeader className={listingTableHeaderCellClass}>
            {t("status")}
          </TableCell>
        </ListingTableHeaderRow>
        <TableBody>
          {rows.map((gw) => (
            <TableRow key={gw.id}>
              <TableCell className={listingTableBodyCellClass}>
                <ListingStackedCell primary={gw.displayName} secondary={gw.name} />
              </TableCell>
              <TableCell className={listingTableBodyCellClass}>
                {gw.kind === "routing" ? t("typeRouting") : t("typeNat")}
              </TableCell>
              <TableCell className={listingTableBodyCellClass}>
                {gw.kind === "nat" ? (
                  t("natCidr", { cidr: gw.natCidrBlock ?? "—" })
                ) : (
                  <div className="space-y-0.5">
                    {(gw.peerTargets ?? []).map((peer) => (
                      <p key={peer}>{peer}</p>
                    ))}
                  </div>
                )}
              </TableCell>
              <TableCell className={listingTableBodyCellClass}>
                <VcnStatusBadge status={gw.status} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </ListingTableShell>
  );
}

export function VcnRouteTablesTable({
  rows,
  gateways,
  vcnId,
  editable,
}: {
  rows: RouteTableRecord[];
  gateways: GatewayRecord[];
  vcnId?: string;
  editable?: boolean;
}) {
  const t = useTranslations("network.details.routeTables");
  const tActions = useTranslations("network.details.actions");
  const gatewayName = new Map(gateways.map((g) => [g.id, g.displayName]));
  const [editId, setEditId] = useState<string | null>(null);
  const editing = rows.find((r) => r.id === editId);
  const canEdit = editable && canEditRouteTables() && vcnId;

  return (
  <>
    <ListingTableShell>
      <Table>
        <ListingTableHeaderRow>
          <TableCell isHeader className={listingTableHeaderCellClass}>
            {t("name")}
          </TableCell>
          <TableCell isHeader className={listingTableHeaderCellClass}>
            {t("routes")}
          </TableCell>
          {canEdit ? (
            <TableCell isHeader className={listingTableHeaderCellClass}>
              {tActions("colActions")}
            </TableCell>
          ) : null}
        </ListingTableHeaderRow>
        <TableBody>
          {rows.map((rt) => (
            <TableRow key={rt.id}>
              <TableCell className={listingTableBodyCellClass}>
                <ListingStackedCell
                  primary={
                    <NameWithDefaultBadge
                      displayName={rt.displayName}
                      isDefault={rt.isDefault}
                      defaultLabel={t("default")}
                    />
                  }
                  secondary={rt.name}
                />
              </TableCell>
              <TableCell className={listingTableBodyCellClass}>
                <div className="space-y-0.5">
                  {rt.routes.map((route) => (
                    <p key={route.id} className="font-mono text-sm">
                      {route.destinationCidr} →{" "}
                      {route.targetType === "gateway"
                        ? (gatewayName.get(route.gatewayId ?? "") ?? t("targetGateway"))
                        : route.targetType === "local"
                          ? t("targetLocal")
                          : t("targetDynamic")}
                    </p>
                  ))}
                </div>
              </TableCell>
              {canEdit ? (
                <TableCell className={listingTableBodyCellClass}>
                  <Button
                    type="button"
                    variant="brandOutline"
                    size="sm"
                    className={appBrandOutlineButtonClass}
                    onClick={() => setEditId(rt.id)}
                  >
                    {tActions("edit")}
                  </Button>
                </TableCell>
              ) : null}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </ListingTableShell>
    {canEdit && vcnId ? (
      <RouteTableSheet
        open={editId != null}
        onOpenChange={(open) => !open && setEditId(null)}
        vcnId={vcnId}
        routeTableId={editId}
        gateways={gateways}
        initialName={editing?.name}
        initialDisplayName={editing?.displayName}
        initialRoutes={editing?.routes}
      />
    ) : null}
  </>
  );
}

function RulesCell({ count }: { count: number }) {
  const t = useTranslations("network.details.securityLists");

  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      {t("ruleCount", { count })}
      {count === 0 ? (
        <Badge variant="light" color="gray" size="sm">
          {t("defaultDeny")}
        </Badge>
      ) : null}
    </span>
  );
}

export function VcnSecurityListsTable({
  rows,
  vcnId,
  editable,
}: {
  rows: SecurityListRecord[];
  vcnId?: string;
  editable?: boolean;
}) {
  const t = useTranslations("network.details.securityLists");
  const tActions = useTranslations("network.details.actions");
  const [editId, setEditId] = useState<string | null>(null);
  const editing = rows.find((r) => r.id === editId);
  const canEdit = editable && canEditSecurityLists() && vcnId;

  return (
  <>
    <ListingTableShell>
      <Table>
        <ListingTableHeaderRow>
          <TableCell isHeader className={listingTableHeaderCellClass}>
            {t("name")}
          </TableCell>
          <TableCell isHeader className={listingTableHeaderCellClass}>
            {t("rules")}
          </TableCell>
          {canEdit ? (
            <TableCell isHeader className={listingTableHeaderCellClass}>
              {tActions("colActions")}
            </TableCell>
          ) : null}
        </ListingTableHeaderRow>
        <TableBody>
          {rows.map((sl) => (
            <TableRow key={sl.id}>
              <TableCell className={listingTableBodyCellClass}>
                <ListingStackedCell
                  primary={
                    <NameWithDefaultBadge
                      displayName={sl.displayName}
                      isDefault={sl.isDefault}
                      defaultLabel={t("default")}
                    />
                  }
                  secondary={sl.name}
                />
              </TableCell>
              <TableCell className={listingTableBodyCellClass}>
                <RulesCell count={sl.rules.length} />
              </TableCell>
              {canEdit ? (
                <TableCell className={listingTableBodyCellClass}>
                  <Button
                    type="button"
                    variant="brandOutline"
                    size="sm"
                    className={appBrandOutlineButtonClass}
                    onClick={() => setEditId(sl.id)}
                  >
                    {tActions("edit")}
                  </Button>
                </TableCell>
              ) : null}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </ListingTableShell>
    {canEdit && vcnId ? (
      <SecurityResourceSheet
        open={editId != null}
        onOpenChange={(open) => !open && setEditId(null)}
        vcnId={vcnId}
        kind="securityList"
        resourceId={editId}
        initialName={editing?.name}
        initialDisplayName={editing?.displayName}
        initialRules={editing?.rules}
      />
    ) : null}
  </>
  );
}

export function VcnNsgsTable({
  rows,
  vcnId,
  editable,
}: {
  rows: NetworkSecurityGroupRecord[];
  vcnId?: string;
  editable?: boolean;
}) {
  const t = useTranslations("network.details.nsgs");
  const tRules = useTranslations("network.details.securityLists");
  const tActions = useTranslations("network.details.actions");
  const [editId, setEditId] = useState<string | null>(null);
  const editing = rows.find((r) => r.id === editId);
  const canEdit = editable && canEditNetworkSecurityGroups() && vcnId;

  return (
  <>
    <ListingTableShell>
      <Table>
        <ListingTableHeaderRow>
          <TableCell isHeader className={listingTableHeaderCellClass}>
            {t("name")}
          </TableCell>
          <TableCell isHeader className={listingTableHeaderCellClass}>
            {t("rules")}
          </TableCell>
          {canEdit ? (
            <TableCell isHeader className={listingTableHeaderCellClass}>
              {tActions("colActions")}
            </TableCell>
          ) : null}
        </ListingTableHeaderRow>
        <TableBody>
          {rows.map((nsg) => (
            <TableRow key={nsg.id}>
              <TableCell className={listingTableBodyCellClass}>
                <ListingStackedCell primary={nsg.displayName} secondary={nsg.name} />
              </TableCell>
              <TableCell className={listingTableBodyCellClass}>
                {tRules("ruleCount", { count: nsg.rules.length })}
              </TableCell>
              {canEdit ? (
                <TableCell className={listingTableBodyCellClass}>
                  <Button
                    type="button"
                    variant="brandOutline"
                    size="sm"
                    className={appBrandOutlineButtonClass}
                    onClick={() => setEditId(nsg.id)}
                  >
                    {tActions("edit")}
                  </Button>
                </TableCell>
              ) : null}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </ListingTableShell>
    {canEdit && vcnId ? (
      <SecurityResourceSheet
        open={editId != null}
        onOpenChange={(open) => !open && setEditId(null)}
        vcnId={vcnId}
        kind="nsg"
        resourceId={editId}
        initialName={editing?.name}
        initialDisplayName={editing?.displayName}
        initialRules={editing?.rules}
      />
    ) : null}
  </>
  );
}
