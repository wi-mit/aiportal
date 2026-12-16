import { AIPORTAL_EARLY_ACCESS, isVcnNetworkingReadOnly } from "./aiportal-network-policy";
import type { VcnCreateFormValues } from "./schema";
import {
  estimateAvailableIps,
  suggestDefaultSubnetCidr,
} from "./validate-cidr";
import type {
  DhcpOptionsRecord,
  GatewayRecord,
  NetworkSecurityGroupRecord,
  RouteTableRecord,
  SecurityListRecord,
  SubnetRecord,
  VcnRecord,
} from "../mock/types";

function id(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function isoNow() {
  return new Date().toISOString();
}

export interface ProvisionedVcnBundle {
  vcn: VcnRecord;
  dhcpOptions: DhcpOptionsRecord;
  routeTables: RouteTableRecord[];
  securityLists: SecurityListRecord[];
  networkSecurityGroups: NetworkSecurityGroupRecord[];
  gateways: GatewayRecord[];
  subnets: SubnetRecord[];
}

export function buildProvisionedVcnBundle(
  form: VcnCreateFormValues,
  meta: {
    organizationId: string;
    vcnId: string;
    dnsDomain?: string;
    dnsLabel?: string;
    cidrBlocks: string[];
  },
): ProvisionedVcnBundle {
  const primaryCidr = meta.cidrBlocks[0] ?? "";
  const now = isoNow();
  const trimmedName = form.name.trim();
  const dhcpId = id("dhcp");
  const defaultRouteTableId = id("rt");
  const defaultSecurityListId = id("seclist");
  const defaultNsgId = id("nsg");

  const dhcpOptions: DhcpOptionsRecord = {
    id: dhcpId,
    vcnId: meta.vcnId,
    resolverType: "internet-and-vcn",
    searchDomainType: form.dnsSearchDomainType ?? "vcn",
    customSearchDomain:
      form.dnsSearchDomainType === "custom" ? form.customDnsSearchDomain?.trim() : undefined,
    readOnly: isVcnNetworkingReadOnly() || AIPORTAL_EARLY_ACCESS,
  };

  const routeTables: RouteTableRecord[] = [
    {
      id: defaultRouteTableId,
      vcnId: meta.vcnId,
      name: `${trimmedName}-default-rt`,
      displayName: "Default Route Table",
      isDefault: true,
      routes: meta.cidrBlocks.map((block) => ({
        id: id("route"),
        destinationCidr: block,
        targetType: "local" as const,
        description: "Local VCN traffic",
      })),
      createdAt: now,
      updatedAt: now,
    },
  ];

  const securityLists: SecurityListRecord[] = [
    {
      id: defaultSecurityListId,
      vcnId: meta.vcnId,
      name: `${trimmedName}-default-deny`,
      displayName: "Default Deny (AiPortal)",
      isDefault: true,
      rules: [],
      createdAt: now,
      updatedAt: now,
    },
    {
      id: id("seclist"),
      vcnId: meta.vcnId,
      name: `${trimmedName}-internal`,
      displayName: "Internal workload access",
      rules: [
        {
          id: id("rule"),
          direction: "ingress",
          protocol: "TCP",
          sourceCidr: primaryCidr,
          fromPort: 1,
          toPort: 65535,
          description: "Allow intra-VCN TCP",
        },
        {
          id: id("rule"),
          direction: "egress",
          protocol: "ALL",
          destinationCidr: "0.0.0.0/0",
          description: "Egress (demo — production routes via customer import)",
        },
      ],
      createdAt: now,
      updatedAt: now,
    },
  ];

  const networkSecurityGroups: NetworkSecurityGroupRecord[] = [
    {
      id: defaultNsgId,
      vcnId: meta.vcnId,
      name: `${trimmedName}-nsg-default`,
      displayName: "Default NSG",
      rules: [
        {
          id: id("rule"),
          direction: "ingress",
          protocol: "TCP",
          sourceCidr: primaryCidr,
          fromPort: 443,
          toPort: 443,
          description: "HTTPS from VCN",
        },
      ],
      createdAt: now,
      updatedAt: now,
    },
  ];

  const routingGatewayId = id("gw");
  const natGatewayId = id("gw");
  const gateways: GatewayRecord[] = [
    {
      id: routingGatewayId,
      vcnId: meta.vcnId,
      kind: "routing",
      name: `${trimmedName}-drg`,
      displayName: "Routing Gateway",
      peerTargets: ["National Hypercloud", "Customer imported routes"],
      status: "AVAILABLE",
      createdAt: now,
    },
    {
      id: natGatewayId,
      vcnId: meta.vcnId,
      kind: "nat",
      name: `${trimmedName}-nat`,
      displayName: "NAT Gateway",
      natCidrBlock: "198.51.100.0/29",
      status: "AVAILABLE",
      createdAt: now,
    },
  ];

  routeTables[0] = {
    ...routeTables[0],
    routes: [
      ...routeTables[0].routes,
      {
        id: id("route"),
        destinationCidr: "0.0.0.0/0",
        targetType: "gateway",
        gatewayId: natGatewayId,
        description: "NAT egress (demo — customer routes in production)",
      },
    ],
  };

  const subnets: SubnetRecord[] = [];
  const defaultSubnetCidr = suggestDefaultSubnetCidr(primaryCidr);
  if (defaultSubnetCidr) {
    const prefix = Number(defaultSubnetCidr.split("/")[1] ?? 24);
    subnets.push({
      id: id("subnet"),
      vcnId: meta.vcnId,
      name: `${trimmedName}-private`,
      displayName: "Default Private Subnet",
      regionId: form.regionId,
      cidr: defaultSubnetCidr,
      availabilityZone: `${form.regionId}-a`,
      availableAddressCount: estimateAvailableIps(prefix),
      status: "AVAILABLE",
      securityListId: defaultSecurityListId,
      routeTableId: defaultRouteTableId,
      isPublic: false,
      dnsResolutionEnabled: true,
    });
  }

  const vcn: VcnRecord = {
    id: meta.vcnId,
    name: trimmedName,
    displayName: form.displayName.trim() || trimmedName,
    organizationId: meta.organizationId,
    regionIds: [form.regionId],
    compartmentId: form.compartmentId,
    cidrBlocks: meta.cidrBlocks,
    status: "ACTIVE",
    lifecycleStatus: "AVAILABLE",
    dnsHostnamesEnabled: form.dnsHostnamesEnabled,
    dnsLabel: meta.dnsLabel,
    dnsDomainName: meta.dnsDomain,
    networkingType: "virtual-cloud-networking",
    dhcpOptionsId: dhcpId,
    createdAt: now,
    tags: form.tags,
  };

  return {
    vcn,
    dhcpOptions,
    routeTables,
    securityLists,
    networkSecurityGroups,
    gateways,
    subnets,
  };
}