import type { SubnetRecord } from "@/components/main/infrastructure/network/mock/types";
import type { ComputeShape } from "../catalog/compute-shapes";

export const COMPUTE_NETWORK_REGION_ID = "aiportal-dso-dubai";

/** Sample subnet OCID for the portal demo when "Specify OCID" is selected. */
export const DEMO_COMPUTE_SUBNET_OCID =
  "ocid1.subnet.oc1.hc.aaaaaaaaz4kqexk7y7zq3n7k4m3k2j1k0w7zq";

/** Unused address in the prod-private-a demo CIDR (10.24.1.0/24). */
export const DEMO_COMPUTE_PRIVATE_IPV4 = "10.24.1.50";

export const DEMO_COMPUTE_PRIVATE_IPV4_OCID =
  "ocid1.privateip.oc1.hc.aaaaaaaax7kqmr4e7zq7n7k4m3k2j1k0";

export function suggestTimestampedNetworkName(prefix: "vcn" | "subnet"): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  const stamp = `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}`;
  return `${prefix}-${stamp}`;
}

type SubnetPublicCheck = Pick<SubnetRecord, "isPublic" | "name" | "displayName">;

export function isSubnetPublicForCompute(subnet: SubnetPublicCheck | undefined): boolean {
  if (!subnet) {
    return false;
  }
  if (subnet.isPublic) {
    return true;
  }
  const label = `${subnet.name} ${subnet.displayName}`.toLowerCase();
  return label.includes("public");
}

export function shapeHasPerformantNetworking(shape: ComputeShape | undefined): boolean {
  return (shape?.gpuQuantity ?? 0) > 0;
}