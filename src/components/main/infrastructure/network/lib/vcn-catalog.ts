import { getRegistrySubnets, getRegistryVcns } from "./vcn-registry";
import type { SubnetRecord, VcnRecord } from "../mock/types";

export function listAllVcns(): VcnRecord[] {
  return getRegistryVcns();
}

export function findVcn(id: string): VcnRecord | undefined {
  return getRegistryVcns().find((v) => v.id === id);
}

export function listVcnsForRegion(regionId: string, organizationId: string): VcnRecord[] {
  if (!regionId) {
    return [];
  }
  return getRegistryVcns().filter(
    (v) =>
      v.organizationId === organizationId &&
      v.regionIds.includes(regionId) &&
      v.status === "ACTIVE" &&
      v.lifecycleStatus === "AVAILABLE",
  );
}

export function listSubnetsForVcn(vcnId: string, regionId: string): SubnetRecord[] {
  if (!vcnId || !regionId) {
    return [];
  }
  return getRegistrySubnets().filter(
    (s) => s.vcnId === vcnId && s.regionId === regionId && s.status === "AVAILABLE",
  );
}

export function findSubnet(id: string): SubnetRecord | undefined {
  return getRegistrySubnets().find((s) => s.id === id);
}