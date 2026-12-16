import {
  MOCK_ORGANIZATION,
  SUBNET_OPTIONS,
  VPC_OPTIONS,
} from "@/components/main/infrastructure/gpu-instances/mock/catalog";
import type {
  DhcpOptionsRecord,
  GatewayRecord,
  NetworkSecurityGroupRecord,
  RouteTableRecord,
  SecurityListRecord,
  SubnetRecord,
  VcnRecord,
} from "./types";

import { DEMO_COMPARTMENT_ID, DEMO_VCN_DISPLAY, DEMO_VCN_ID } from "@/lib/demo-tenancy";
import { getPrimaryVcnCidr } from "../lib/vcn-cidr";

const DEFAULT_COMPARTMENT = DEMO_COMPARTMENT_ID;

function iso(seedIndex: number) {
  return new Date(Date.UTC(2025, seedIndex + 1, 10)).toISOString();
}

function buildResourcesForVcn(
  vcn: Pick<VcnRecord, "id" | "name" | "cidrBlocks" | "regionIds">,
  index: number,
): {
  dhcp: DhcpOptionsRecord;
  routeTables: RouteTableRecord[];
  securityLists: SecurityListRecord[];
  nsgs: NetworkSecurityGroupRecord[];
  gateways: GatewayRecord[];
} {
  const created = iso(index);
  const dhcpId = `dhcp-${vcn.id}`;
  const rtId = `rt-${vcn.id}-default`;
  const slDefaultId = `seclist-${vcn.id}-deny`;
  const slInternalId = `seclist-${vcn.id}-internal`;
  const nsgId = `nsg-${vcn.id}-default`;
  const drgId = `gw-${vcn.id}-drg`;
  const natId = `gw-${vcn.id}-nat`;
  const primaryCidr = getPrimaryVcnCidr(vcn);

  return {
    dhcp: {
      id: dhcpId,
      vcnId: vcn.id,
      resolverType: "internet-and-vcn",
      searchDomainType: "vcn",
      readOnly: true,
    },
    routeTables: [
      {
        id: rtId,
        vcnId: vcn.id,
        name: `${vcn.name}-default-rt`,
        displayName: "Default Route Table",
        isDefault: true,
        routes: [
          ...vcn.cidrBlocks.map((block, blockIndex) => ({
            id: `route-${vcn.id}-local-${blockIndex}`,
            destinationCidr: block,
            targetType: "local" as const,
            description: "Local VCN traffic",
          })),
          {
            id: `route-${vcn.id}-nat`,
            destinationCidr: "0.0.0.0/0",
            targetType: "gateway",
            gatewayId: natId,
            description: "NAT egress",
          },
        ],
        createdAt: created,
        updatedAt: created,
      },
    ],
    securityLists: [
      {
        id: slDefaultId,
        vcnId: vcn.id,
        name: `${vcn.name}-default-deny`,
        displayName: "Default Deny (AiPortal)",
        isDefault: true,
        rules: [],
        createdAt: created,
        updatedAt: created,
      },
      {
        id: slInternalId,
        vcnId: vcn.id,
        name: `${vcn.name}-internal`,
        displayName: "Internal workload access",
        rules: [
          {
            id: `rule-${vcn.id}-intra`,
            direction: "ingress",
            protocol: "TCP",
            sourceCidr: primaryCidr,
            fromPort: 1,
            toPort: 65535,
            description: "Intra-VCN TCP",
          },
        ],
        createdAt: created,
        updatedAt: created,
      },
    ],
    nsgs: [
      {
        id: nsgId,
        vcnId: vcn.id,
        name: `${vcn.name}-nsg-default`,
        displayName: "Default NSG",
        rules: [
          {
            id: `rule-${vcn.id}-https`,
            direction: "ingress",
            protocol: "TCP",
            sourceCidr: primaryCidr,
            fromPort: 443,
            toPort: 443,
            description: "HTTPS from VCN",
          },
        ],
        createdAt: created,
        updatedAt: created,
      },
    ],
    gateways: [
      {
        id: drgId,
        vcnId: vcn.id,
        kind: "routing",
        name: `${vcn.name}-drg`,
        displayName: "Routing Gateway",
        peerTargets: ["National Hypercloud", "Customer environment"],
        status: "AVAILABLE",
        createdAt: created,
      },
      {
        id: natId,
        vcnId: vcn.id,
        kind: "nat",
        name: `${vcn.name}-nat`,
        displayName: "NAT Gateway",
        natCidrBlock: "198.51.100.0/29",
        status: "AVAILABLE",
        createdAt: created,
      },
    ],
  };
}

export const SEED_VCNS: VcnRecord[] = VPC_OPTIONS.map((v, index) => {
  const dhcpId = `dhcp-${v.id}`;
  const isGitexDefault = v.id === DEMO_VCN_ID;
  return {
    id: v.id,
    name: v.name,
    displayName: isGitexDefault ? DEMO_VCN_DISPLAY : v.displayName,
    organizationId: v.organizationId,
    regionIds: v.regionIds,
    compartmentId: DEFAULT_COMPARTMENT,
    cidrBlocks: [v.cidr ?? "10.0.0.0/16"],
    status: v.status,
    lifecycleStatus: "AVAILABLE",
    isDefault: v.isDefault ?? isGitexDefault,
    dnsHostnamesEnabled: true,
    dnsLabel: v.name.replace(/-/g, "").slice(0, 15) || "vcn",
    dnsDomainName: `${v.name.replace(/-/g, "")}.vcn.oraclevcn.com`,
    networkingType: "virtual-cloud-networking",
    dhcpOptionsId: dhcpId,
    createdAt: iso(index),
    tags: [],
  };
});

const seedBundles = SEED_VCNS.map((vcn, index) => buildResourcesForVcn(vcn, index));

export const SEED_DHCP_OPTIONS: DhcpOptionsRecord[] = seedBundles.map((b) => b.dhcp);

export const SEED_ROUTE_TABLES: RouteTableRecord[] = seedBundles.flatMap((b) => b.routeTables);

export const SEED_SECURITY_LISTS: SecurityListRecord[] = seedBundles.flatMap((b) => b.securityLists);

export const SEED_NETWORK_SECURITY_GROUPS: NetworkSecurityGroupRecord[] = seedBundles.flatMap(
  (b) => b.nsgs,
);

export const SEED_GATEWAYS: GatewayRecord[] = seedBundles.flatMap((b) => b.gateways);

const subnetSecurityList = (vpcId: string) => `seclist-${vpcId}-deny`;
const subnetRouteTable = (vpcId: string) => `rt-${vpcId}-default`;

export const SEED_SUBNETS: SubnetRecord[] = SUBNET_OPTIONS.map((s) => ({
  id: s.id,
  vcnId: s.vpcId,
  name: s.name,
  displayName: s.displayName,
  regionId: s.regionId,
  cidr: s.cidr,
  availabilityZone: s.availabilityZone,
  availableAddressCount: s.availableAddressCount,
  status: s.status,
  securityListId: subnetSecurityList(s.vpcId),
  routeTableId: subnetRouteTable(s.vpcId),
  isPublic: false,
  dnsResolutionEnabled: true,
}));

export { MOCK_ORGANIZATION };

export const EMPTY_NETWORK_RESOURCES = {
  vcns: SEED_VCNS,
  subnets: SEED_SUBNETS,
  dhcpOptions: SEED_DHCP_OPTIONS,
  routeTables: SEED_ROUTE_TABLES,
  securityLists: SEED_SECURITY_LISTS,
  networkSecurityGroups: SEED_NETWORK_SECURITY_GROUPS,
  gateways: SEED_GATEWAYS,
};