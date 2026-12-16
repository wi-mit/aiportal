"use client";

import TableRowActionsMenu from "@/components/common/table-row-actions-menu";
import { DropdownMenuItem, DropdownMenuSeparator } from "@/components/ui/dropdown";
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { useNetworkStore } from "../hooks/use-network-store";
import {
  canEditNetworkSecurityGroups,
  canEditRouteTables,
  canEditSecurityLists,
  canEditSubnets,
} from "../lib/aiportal-network-policy";
import type { VcnRecord } from "../mock/types";
import RouteTableSheet from "../details/route-table-sheet";
import SecurityResourceSheet from "../details/security-resource-sheet";
import SubnetCreateSheet from "../details/subnet-create-sheet";

interface VcnRowActionsProps {
  row: VcnRecord;
}

export default function VcnRowActions({ row }: VcnRowActionsProps) {
  const tListing = useTranslations("network.listing");
  const tActions = useTranslations("network.details.actions");
  const {
    listSecurityListsForVcn,
    listRouteTablesForVcn,
    listGatewaysForVcn,
  } = useNetworkStore();

  const regionId = row.regionIds[0] ?? "aiportal-dso-dubai";
  const securityLists = listSecurityListsForVcn(row.id);
  const routeTables = listRouteTablesForVcn(row.id);
  const gateways = listGatewaysForVcn(row.id);

  const [subnetOpen, setSubnetOpen] = useState(false);
  const [routeOpen, setRouteOpen] = useState(false);
  const [securityOpen, setSecurityOpen] = useState(false);
  const [nsgOpen, setNsgOpen] = useState(false);

  const isProvisioning = row.lifecycleStatus === "PROVISIONING";
  const canManageResources = row.lifecycleStatus === "AVAILABLE";

  const showSubnet = canManageResources && canEditSubnets();
  const showRoute = canManageResources && canEditRouteTables();
  const showSl = canManageResources && canEditSecurityLists();
  const showNsg = canManageResources && canEditNetworkSecurityGroups();
  const showCreateGroup = showSubnet || showRoute || showSl || showNsg;

  const detailsHref = isProvisioning
    ? `/infrastructure/network/${row.id}/provisioning`
    : `/infrastructure/network/${row.id}`;

  return (
    <>
      <TableRowActionsMenu>
        <DropdownMenuItem render={<Link href={detailsHref} />}>
          {isProvisioning ? tListing("actionViewProvisioning") : tListing("actionView")}
        </DropdownMenuItem>

        {isProvisioning ? (
          <DropdownMenuItem render={<Link href={`/infrastructure/network/${row.id}`} />}>
            {tListing("actionView")}
          </DropdownMenuItem>
        ) : null}

        {showCreateGroup ? (
          <>
            <DropdownMenuSeparator />
            {showSubnet ? (
              <DropdownMenuItem onClick={() => setSubnetOpen(true)}>
                {tActions("createSubnet")}
              </DropdownMenuItem>
            ) : null}
            {showRoute ? (
              <DropdownMenuItem onClick={() => setRouteOpen(true)}>
                {tActions("createRouteTable")}
              </DropdownMenuItem>
            ) : null}
            {showSl ? (
              <DropdownMenuItem onClick={() => setSecurityOpen(true)}>
                {tActions("createSecurityList")}
              </DropdownMenuItem>
            ) : null}
            {showNsg ? (
              <DropdownMenuItem onClick={() => setNsgOpen(true)}>
                {tActions("createNsg")}
              </DropdownMenuItem>
            ) : null}
          </>
        ) : null}
      </TableRowActionsMenu>

      {showSubnet ? (
        <SubnetCreateSheet
          open={subnetOpen}
          onOpenChange={setSubnetOpen}
          vcn={row}
          regionId={regionId}
          securityLists={securityLists}
          routeTables={routeTables}
        />
      ) : null}
      {showRoute ? (
        <RouteTableSheet
          open={routeOpen}
          onOpenChange={setRouteOpen}
          vcnId={row.id}
          routeTableId={null}
          gateways={gateways}
        />
      ) : null}
      {showSl ? (
        <SecurityResourceSheet
          open={securityOpen}
          onOpenChange={setSecurityOpen}
          vcnId={row.id}
          kind="securityList"
          resourceId={null}
        />
      ) : null}
      {showNsg ? (
        <SecurityResourceSheet
          open={nsgOpen}
          onOpenChange={setNsgOpen}
          vcnId={row.id}
          kind="nsg"
          resourceId={null}
        />
      ) : null}
    </>
  );
}