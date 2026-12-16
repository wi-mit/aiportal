export type VcnLifecycleStatus = "AVAILABLE" | "PROVISIONING" | "FAILED";

export type VcnProvisioningStageId =
  | "validate"
  | "dhcp"
  | "gateways"
  | "security"
  | "subnets"
  | "routes"
  | "ready";

export const VCN_PROVISIONING_STAGES: VcnProvisioningStageId[] = [
  "validate",
  "dhcp",
  "gateways",
  "security",
  "subnets",
  "routes",
  "ready",
];

export type ProvisioningDemoPace = "standard" | "fast";

export interface VcnProvisioningState {
  stageIndex: number;
  failed: boolean;
  startedAt: string;
  completedAt?: string;
  failureMessage?: string;
  stageMs?: number;
  demoPace?: ProvisioningDemoPace;
}

export type DnsResolverType = "internet-and-vcn" | "custom";
export type DnsSearchDomainType = "subnet" | "vcn" | "custom";

export interface VcnTag {
  key: string;
  value: string;
  namespace?: string;
}

export interface DhcpOptionsRecord {
  id: string;
  vcnId: string;
  resolverType: DnsResolverType;
  /** Set when resolverType is custom (showcase only). */
  customDnsServers?: string[];
  searchDomainType: DnsSearchDomainType;
  customSearchDomain?: string;
  /** Provisioning locked in demo-grade / early-access resolver. */
  readOnly: boolean;
}

export interface SecurityListRule {
  id: string;
  direction: "ingress" | "egress";
  protocol: "TCP" | "UDP" | "ICMP" | "ALL";
  sourceCidr?: string;
  destinationCidr?: string;
  fromPort?: number;
  toPort?: number;
  description?: string;
}

export interface SecurityListRecord {
  id: string;
  vcnId: string;
  name: string;
  displayName: string;
  isDefault?: boolean;
  rules: SecurityListRule[];
  createdAt: string;
  updatedAt: string;
}

export interface NetworkSecurityGroupRecord {
  id: string;
  vcnId: string;
  name: string;
  displayName: string;
  rules: SecurityListRule[];
  createdAt: string;
  updatedAt: string;
}

export type GatewayKind = "routing" | "nat";

export interface GatewayRecord {
  id: string;
  vcnId: string;
  kind: GatewayKind;
  name: string;
  displayName: string;
  /** NAT: predefined /29 for demo (§4.4.4). */
  natCidrBlock?: string;
  /** Routing gateway peers (NH cloud / customer — demo labels only). */
  peerTargets?: string[];
  status: "AVAILABLE" | "PROVISIONING";
  createdAt: string;
}

export interface RouteRule {
  id: string;
  destinationCidr: string;
  targetType: "gateway" | "local" | "dynamic";
  gatewayId?: string;
  description?: string;
}

export interface RouteTableRecord {
  id: string;
  vcnId: string;
  name: string;
  displayName: string;
  isDefault?: boolean;
  routes: RouteRule[];
  createdAt: string;
  updatedAt: string;
}

export interface VcnRecord {
  id: string;
  name: string;
  displayName: string;
  organizationId: string;
  regionIds: string[];
  compartmentId: string;
  cidrBlocks: string[];
  status: "ACTIVE" | "INACTIVE";
  lifecycleStatus: VcnLifecycleStatus;
  isDefault?: boolean;
  dnsHostnamesEnabled: boolean;
  dnsLabel?: string;
  dnsDomainName?: string;
  networkingType: "virtual-cloud-networking";
  dhcpOptionsId: string;
  createdAt: string;
  tags: VcnTag[];
  provisioning?: VcnProvisioningState;
}

export interface SubnetRecord {
  id: string;
  vcnId: string;
  name: string;
  displayName: string;
  regionId: string;
  cidr: string;
  availabilityZone?: string;
  availableAddressCount?: number;
  status: "AVAILABLE" | "UNAVAILABLE";
  securityListId: string;
  routeTableId: string;
  /** Public subnet — greyed / disallowed in early access (§4.4.3). */
  isPublic: boolean;
  dnsResolutionEnabled: boolean;
}