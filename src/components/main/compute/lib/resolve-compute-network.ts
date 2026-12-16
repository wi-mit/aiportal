import { MOCK_ORGANIZATION } from "../catalog/resources";
import type {
  CreateSubnetInput,
  CreateSubnetResult,
  CreateVcnResult,
} from "@/components/main/infrastructure/network/hooks/use-network-store";
import type {
  RouteTableRecord,
  SecurityListRecord,
} from "@/components/main/infrastructure/network/mock/types";
import type { VcnCreateFormValues } from "@/components/main/infrastructure/network/lib/schema";
import { isValidIpv4Cidr } from "@/components/main/infrastructure/network/lib/validate-cidr";
import { COMPUTE_NETWORK_REGION_ID } from "./network-step-utils";
import type { ComputeInstanceFormValues } from "./schema";

export type NetworkResolverDeps = {
  createVcn: (form: VcnCreateFormValues) => CreateVcnResult;
  createSubnet: (input: CreateSubnetInput) => CreateSubnetResult;
  listSecurityListsForVcn: (vcnId: string) => SecurityListRecord[];
  listRouteTablesForVcn: (vcnId: string) => RouteTableRecord[];
};

export type ResolveNetworkResult =
  | { ok: true; form: ComputeInstanceFormValues }
  | { ok: false; field: string; code: string };

function demoOcidVpcId(ocid: string) {
  return `ocid-vcn-${ocid.slice(-12).replace(/[^a-zA-Z0-9]/g, "") || "demo"}`;
}

function demoOcidSubnetId(ocid: string) {
  return `ocid-subnet-${ocid.slice(-12).replace(/[^a-zA-Z0-9]/g, "") || "demo"}`;
}

export function resolveComputeNetworkForSubmit(
  form: ComputeInstanceFormValues,
  deps: NetworkResolverDeps,
): ResolveNetworkResult {
  if (form.primaryNetworkMode === "subnet_ocid") {
    const ocid = form.subnetOcid?.trim() ?? "";
    if (!ocid) {
      return { ok: false, field: "subnetOcid", code: "subnetOcidRequired" };
    }
    return {
      ok: true,
      form: {
        ...form,
        vpcId: demoOcidVpcId(ocid),
        subnetId: demoOcidSubnetId(ocid),
        useNsg: false,
        nsgIds: [],
      },
    };
  }

  if (form.primaryNetworkMode === "create_vcn") {
    const name = form.newVcnName?.trim() ?? "";
    if (!name) {
      return { ok: false, field: "newVcnName", code: "vcnNameRequired" };
    }
    const compartmentId = form.newVcnCompartmentId || form.compartmentId;
    const vcnForm: VcnCreateFormValues = {
      displayName: name,
      name: name.replace(/[^a-zA-Z0-9_-]/g, "-").slice(0, 63),
      compartmentId,
      regionId: COMPUTE_NETWORK_REGION_ID,
      ipv4CidrBlocks: ["10.0.0.0/16"],
      dnsHostnamesEnabled: form.privateDnsEnabled,
      dnsSearchDomainType: "vcn",
      dnsLabel: undefined,
      tags: [],
      termsAccepted: true,
    };
    const created = deps.createVcn(vcnForm);
    if (!created.ok) {
      return { ok: false, field: "newVcnName", code: created.error };
    }
    let vpcId = created.record.id;
    let subnetId = "";

    if (form.subnetMode === "create_public_subnet") {
      const subnetName = form.newSubnetName?.trim() ?? "";
      const cidr = form.newSubnetCidr?.trim() ?? "";
      if (!subnetName) {
        return { ok: false, field: "newSubnetName", code: "subnetNameRequired" };
      }
      if (!isValidIpv4Cidr(cidr)) {
        return { ok: false, field: "newSubnetCidr", code: "subnetCidrInvalid" };
      }
      const securityLists = deps.listSecurityListsForVcn(vpcId);
      const routeTables = deps.listRouteTablesForVcn(vpcId);
      const securityListId =
        securityLists.find((list) => !list.isDefault)?.id ?? securityLists[0]?.id ?? "";
      const routeTableId =
        routeTables.find((table) => table.isDefault)?.id ?? routeTables[0]?.id ?? "";
      if (!securityListId || !routeTableId) {
        return { ok: false, field: "newSubnetName", code: "missingSecurityList" };
      }
      const subnetResult = deps.createSubnet({
        vcnId: vpcId,
        regionId: COMPUTE_NETWORK_REGION_ID,
        name: subnetName,
        displayName: subnetName,
        cidr,
        securityListId,
        routeTableId,
        isPublic: true,
      });
      if (!subnetResult.ok) {
        return { ok: false, field: "newSubnetCidr", code: subnetResult.error };
      }
      subnetId = subnetResult.record.id;
    } else if (form.subnetId) {
      subnetId = form.subnetId;
    } else {
      return { ok: false, field: "subnetId", code: "subnetRequired" };
    }

    return {
      ok: true,
      form: { ...form, vpcId, subnetId },
    };
  }

  if (!form.vpcId) {
    return { ok: false, field: "vpcId", code: "vpcRequired" };
  }
  if (!form.subnetId) {
    return { ok: false, field: "subnetId", code: "subnetRequired" };
  }

  return { ok: true, form };
}