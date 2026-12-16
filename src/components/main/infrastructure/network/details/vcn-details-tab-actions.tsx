"use client";

import { appPrimaryButtonClass } from "@/components/common/app-button-classes";
import { Button } from "@/components/ui/button";
import {
  canEditNetworkSecurityGroups,
  canEditRouteTables,
  canEditSecurityLists,
  canEditSubnets,
} from "../lib/aiportal-network-policy";
import type {
  GatewayRecord,
  RouteTableRecord,
  SecurityListRecord,
} from "../mock/types";
import { useNetworkStore } from "../hooks/use-network-store";
import SubnetCreateSheet from "./subnet-create-sheet";
import RouteTableSheet from "./route-table-sheet";
import SecurityResourceSheet from "./security-resource-sheet";
import { useTranslations } from "next-intl";
import { useState } from "react";

type TabKind = "subnets" | "routeTables" | "securityLists" | "nsgs";

export default function VcnDetailsTabActions({
  vcnId,
  regionId,
  tab,
  securityLists,
  routeTables,
  gateways = [],
}: {
  vcnId: string;
  regionId: string;
  tab: TabKind;
  securityLists: SecurityListRecord[];
  routeTables: RouteTableRecord[];
  gateways?: GatewayRecord[];
}) {
  const t = useTranslations("network.details.actions");
  const { getVcn } = useNetworkStore();
  const vcn = getVcn(vcnId);
  const [subnetOpen, setSubnetOpen] = useState(false);
  const [routeOpen, setRouteOpen] = useState(false);
  const [securityOpen, setSecurityOpen] = useState(false);
  const [nsgOpen, setNsgOpen] = useState(false);

  if (!vcn) {
    return null;
  }

  const showSubnet = tab === "subnets" && canEditSubnets();
  const showRoute = tab === "routeTables" && canEditRouteTables();
  const showSl = tab === "securityLists" && canEditSecurityLists();
  const showNsg = tab === "nsgs" && canEditNetworkSecurityGroups();

  if (!showSubnet && !showRoute && !showSl && !showNsg) {
    return null;
  }

  return (
    <div className="mb-4 flex justify-end">
      {showSubnet ? (
        <>
          <Button
            type="button"
            variant="brand"
            className={appPrimaryButtonClass}
            onClick={() => setSubnetOpen(true)}
          >
            {t("createSubnet")}
          </Button>
          <SubnetCreateSheet
            open={subnetOpen}
            onOpenChange={setSubnetOpen}
            vcn={vcn}
            regionId={regionId}
            securityLists={securityLists}
            routeTables={routeTables}
          />
        </>
      ) : null}
      {showRoute ? (
        <>
          <Button
            type="button"
            variant="brand"
            className={appPrimaryButtonClass}
            onClick={() => setRouteOpen(true)}
          >
            {t("createRouteTable")}
          </Button>
          <RouteTableSheet
            open={routeOpen}
            onOpenChange={setRouteOpen}
            vcnId={vcnId}
            routeTableId={null}
            gateways={gateways}
          />
        </>
      ) : null}
      {showSl ? (
        <>
          <Button
            type="button"
            variant="brand"
            className={appPrimaryButtonClass}
            onClick={() => setSecurityOpen(true)}
          >
            {t("createSecurityList")}
          </Button>
          <SecurityResourceSheet
            open={securityOpen}
            onOpenChange={setSecurityOpen}
            vcnId={vcnId}
            kind="securityList"
            resourceId={null}
          />
        </>
      ) : null}
      {showNsg ? (
        <>
          <Button
            type="button"
            variant="brand"
            className={appPrimaryButtonClass}
            onClick={() => setNsgOpen(true)}
          >
            {t("createNsg")}
          </Button>
          <SecurityResourceSheet
            open={nsgOpen}
            onOpenChange={setNsgOpen}
            vcnId={vcnId}
            kind="nsg"
            resourceId={null}
          />
        </>
      ) : null}
    </div>
  );
}