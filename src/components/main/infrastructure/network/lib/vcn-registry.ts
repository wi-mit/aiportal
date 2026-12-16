import { EMPTY_NETWORK_RESOURCES } from "../mock/seed";
import type {
  DhcpOptionsRecord,
  GatewayRecord,
  NetworkSecurityGroupRecord,
  RouteTableRecord,
  SecurityListRecord,
  SubnetRecord,
  VcnRecord,
} from "../mock/types";

type Snapshot = {
  vcns: VcnRecord[];
  subnets: SubnetRecord[];
  dhcpOptions: DhcpOptionsRecord[];
  routeTables: RouteTableRecord[];
  securityLists: SecurityListRecord[];
  networkSecurityGroups: NetworkSecurityGroupRecord[];
  gateways: GatewayRecord[];
};

let snapshot: Snapshot = { ...EMPTY_NETWORK_RESOURCES };

export function setNetworkRegistrySnapshot(next: Snapshot) {
  snapshot = next;
}

export function resetNetworkRegistryToSeed() {
  snapshot = { ...EMPTY_NETWORK_RESOURCES };
}

export function getRegistryVcns(): VcnRecord[] {
  return snapshot.vcns;
}

export function getRegistrySubnets(): SubnetRecord[] {
  return snapshot.subnets;
}

export function getRegistrySecurityLists(): SecurityListRecord[] {
  return snapshot.securityLists;
}

export function getRegistryNetworkSecurityGroups(): NetworkSecurityGroupRecord[] {
  return snapshot.networkSecurityGroups;
}

export function getNsgsForPicker(vcnId?: string) {
  const nsgs = snapshot.networkSecurityGroups;
  if (!vcnId) {
    return nsgs;
  }
  return nsgs.filter((n) => n.vcnId === vcnId);
}