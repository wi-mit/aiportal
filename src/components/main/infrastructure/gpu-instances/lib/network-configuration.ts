import {
  findSubnet,
  findVcn,
  listSubnetsForVcn,
  listVcnsForRegion,
} from "@/components/main/infrastructure/network/lib/vcn-catalog";
import { DEFAULT_SECURITY_GROUPS } from "../mock/catalog";
import {
  DEMO_DYNAMIC_PUBLIC_IP_HOURLY,
  DEMO_RESERVED_PUBLIC_IP_HOURLY,
  MOCK_ALLOCATED_PRIVATE_IPS,
  MOCK_RESERVED_PUBLIC_IPS,
  NETWORK_RESERVED_GATEWAY_OCTETS,
} from "../mock/network-catalog";
import type { SecurityGroupOption } from "../mock/types";
import { getResolvedEnvironmentDisplay } from "./environment-configuration";
import type { GpuInstanceFormSchema } from "./schema";

export function getVirtualNetworksForOrganization(regionId: string, organizationId: string) {
  if (!regionId) {
    return [];
  }
  return listVcnsForRegion(regionId, organizationId);
}

export function getDefaultVirtualNetwork(regionId: string, organizationId: string) {
  const eligible = getVirtualNetworksForOrganization(regionId, organizationId);
  return eligible.find((v) => v.isDefault) ?? (eligible.length === 1 ? eligible[0] : undefined);
}

export function getSubnetsForVpc(vpcId: string, regionId: string) {
  if (!vpcId || !regionId) {
    return [];
  }
  return listSubnetsForVcn(vpcId, regionId);
}

export function getVpcById(vpcId: string) {
  return findVcn(vpcId);
}

export function getSubnetById(subnetId: string) {
  return findSubnet(subnetId);
}

export function getSecurityGroupsForNetwork(
  organizationId: string,
  vpcId: string,
  groups: SecurityGroupOption[],
) {
  return groups.filter(
    (g) =>
      g.organizationId === organizationId &&
      (g.networkId === "*" || g.networkId === vpcId),
  );
}

export function getReservedPublicIps(regionId: string, organizationId: string) {
  return MOCK_RESERVED_PUBLIC_IPS.filter(
    (ip) => ip.organizationId === organizationId && ip.regionId === regionId && ip.status === "AVAILABLE",
  );
}

export function suggestSshUsername(form: GpuInstanceFormSchema): string {
  const { entry } = getResolvedEnvironmentDisplay(form);
  if (!entry) {
    return "ubuntu";
  }
  const os = entry.osName.toLowerCase();
  if (os.includes("ubuntu") || os.includes("debian")) {
    return "ubuntu";
  }
  return "gpuuser";
}

function ipv4ToInt(ip: string): number | null {
  const parts = ip.trim().split(".");
  if (parts.length !== 4) {
    return null;
  }
  let n = 0;
  for (const p of parts) {
    const octet = Number(p);
    if (!Number.isInteger(octet) || octet < 0 || octet > 255) {
      return null;
    }
    n = (n << 8) + octet;
  }
  return n >>> 0;
}

function parseCidr(cidr: string): { network: number; mask: number } | null {
  const [ip, bits] = cidr.split("/");
  const maskBits = Number(bits);
  if (!ip || !Number.isInteger(maskBits) || maskBits < 0 || maskBits > 32) {
    return null;
  }
  const network = ipv4ToInt(ip);
  if (network == null) {
    return null;
  }
  const mask = maskBits === 0 ? 0 : (~0 << (32 - maskBits)) >>> 0;
  return { network: network & mask, mask };
}

export function ipInSubnet(ip: string, subnetCidr: string): boolean {
  const addr = ipv4ToInt(ip);
  const cidr = parseCidr(subnetCidr);
  if (addr == null || !cidr) {
    return false;
  }
  return (addr & cidr.mask) === cidr.network;
}

export function isReservedOrAllocatedPrivateIp(subnetId: string, ip: string): boolean {
  const lastOctet = Number(ip.split(".")[3]);
  if (NETWORK_RESERVED_GATEWAY_OCTETS.includes(lastOctet)) {
    return true;
  }
  return MOCK_ALLOCATED_PRIVATE_IPS.some((a) => a.subnetId === subnetId && a.address === ip);
}

export function securityGroupAllowsSsh(group: SecurityGroupOption | undefined): boolean {
  if (!group) {
    return false;
  }
  return (group.inboundRules ?? []).some(
    (r) =>
      r.protocol === "TCP" &&
      r.fromPort === 22 &&
      r.toPort === 22 &&
      r.sourceCidr !== undefined,
  );
}

export type ConnectionMethod = "PUBLIC_SSH" | "PRIVATE_SSH" | "SSH_NOT_PERMITTED" | "NEEDS_CONFIGURATION";

export function getConnectionMethod(
  form: GpuInstanceFormSchema,
  securityGroups: SecurityGroupOption[] = DEFAULT_SECURITY_GROUPS,
): ConnectionMethod {
  if (!form.vpcId || !form.subnetId || !form.sshKeyId) {
    return "NEEDS_CONFIGURATION";
  }
  if (form.publicIpMode === "DYNAMIC" || form.publicIpMode === "RESERVED" || form.publicIpEnabled) {
    return securityGroupAllowsSshById(form, securityGroups) ? "PUBLIC_SSH" : "SSH_NOT_PERMITTED";
  }
  return securityGroupAllowsSshById(form, securityGroups) ? "PRIVATE_SSH" : "SSH_NOT_PERMITTED";
}

export function securityGroupAllowsSshById(
  form: Pick<GpuInstanceFormSchema, "securityGroupId">,
  groups?: SecurityGroupOption[],
) {
  const group = groups?.find((g) => g.id === form.securityGroupId);
  return securityGroupAllowsSsh(group);
}

export function resolvePublicIpMode(form: GpuInstanceFormSchema): "NONE" | "DYNAMIC" | "RESERVED" {
  if (form.publicIpMode && form.publicIpMode !== "NONE") {
    return form.publicIpMode;
  }
  if (!form.publicIpEnabled) {
    return "NONE";
  }
  return form.reservedPublicIpId ? "RESERVED" : "DYNAMIC";
}

export function estimateNetworkHourly(form: GpuInstanceFormSchema): number | null {
  const mode = resolvePublicIpMode(form);
  if (mode === "NONE") {
    return 0;
  }
  if (mode === "RESERVED") {
    return DEMO_RESERVED_PUBLIC_IP_HOURLY;
  }
  return DEMO_DYNAMIC_PUBLIC_IP_HOURLY;
}

export interface NetworkStepValidationIssue {
  field: keyof GpuInstanceFormSchema;
  message: string;
}

export function validateNetworkStep(
  form: GpuInstanceFormSchema,
  securityGroups: SecurityGroupOption[],
): NetworkStepValidationIssue[] {
  const issues: NetworkStepValidationIssue[] = [];

  if (!form.regionId) {
    issues.push({
      field: "vpcId",
      message: "Select a deployment region before configuring networking.",
    });
    return issues;
  }

  if (!form.vpcId) {
    issues.push({ field: "vpcId", message: "Select a virtual network." });
  } else {
    const vpcOk = getVirtualNetworksForOrganization(form.regionId, form.organizationId).some(
      (v) => v.id === form.vpcId,
    );
    if (!vpcOk) {
      issues.push({
        field: "vpcId",
        message: "Selected virtual network is not available in this region.",
      });
    }
  }

  if (!form.subnetId) {
    issues.push({ field: "subnetId", message: "Select a subnet." });
  } else if (form.vpcId) {
    const subnetOk = getSubnetsForVpc(form.vpcId, form.regionId).some((s) => s.id === form.subnetId);
    if (!subnetOk) {
      issues.push({
        field: "subnetId",
        message: "Selected subnet is not available in this network and region.",
      });
    }
  }

  if (form.privateIpMode === "MANUAL") {
    const ip = form.manualPrivateIp?.trim() ?? "";
    if (!ip) {
      issues.push({ field: "manualPrivateIp", message: "Enter a private IP address." });
    } else {
      const subnet = getSubnetById(form.subnetId);
      if (subnet && !ipInSubnet(ip, subnet.cidr)) {
        issues.push({
          field: "manualPrivateIp",
          message: `Address must be within subnet range ${subnet.cidr}.`,
        });
      } else if (subnet && isReservedOrAllocatedPrivateIp(subnet.id, ip)) {
        issues.push({
          field: "manualPrivateIp",
          message: "This address is reserved or already allocated.",
        });
      }
    }
  }

  const publicMode = resolvePublicIpMode(form);
  if (publicMode === "RESERVED") {
    if (!form.reservedPublicIpId) {
      issues.push({
        field: "reservedPublicIpId",
        message: "Select a reserved public IP address.",
      });
    } else {
      const eligible = getReservedPublicIps(form.regionId, form.organizationId);
      if (!eligible.some((e) => e.id === form.reservedPublicIpId)) {
        issues.push({
          field: "reservedPublicIpId",
          message: "Selected reserved public IP is not available in this region.",
        });
      }
    }
  }

  if (!form.securityGroupId) {
    issues.push({ field: "securityGroupId", message: "Select a security group." });
  } else if (form.vpcId) {
    const sgOk = getSecurityGroupsForNetwork(
      form.organizationId,
      form.vpcId,
      securityGroups,
    ).some((g) => g.id === form.securityGroupId);
    if (!sgOk) {
      issues.push({
        field: "securityGroupId",
        message: "Selected security group is not eligible for this network.",
      });
    }
  }

  const sshUser = form.sshUsername?.trim() ?? "";
  if (!sshUser) {
    issues.push({ field: "sshUsername", message: "SSH username is required." });
  } else if (!/^[a-z_][a-z0-9_-]{0,31}$/i.test(sshUser)) {
    issues.push({
      field: "sshUsername",
      message: "Enter a valid Linux username for SSH access.",
    });
  }

  if (!form.sshKeyId) {
    issues.push({ field: "sshKeyId", message: "Select or add an SSH public key." });
  }

  if (publicMode !== "NONE") {
    const cidr = form.trustedSourceCidr?.trim() ?? "";
    if (!cidr) {
      issues.push({
        field: "trustedSourceCidr",
        message: "Enter a trusted source IP or CIDR for SSH access.",
      });
    } else if (!isValidTrustedSourceCidr(cidr)) {
      issues.push({
        field: "trustedSourceCidr",
        message: "Enter a valid IPv4 address or CIDR. Unrestricted 0.0.0.0/0 is not permitted.",
      });
    }
    const sg = securityGroups.find((g) => g.id === form.securityGroupId);
    if (!securityGroupAllowsSsh(sg)) {
      issues.push({
        field: "securityGroupId",
        message: "No compatible security configuration is available for Public SSH Access.",
      });
    }
    if (form.regionId && !isPublicIpAvailableForRegion(form.regionId)) {
      issues.push({
        field: "publicIpEnabled",
        message: "Public IP allocation is not available in the selected region.",
      });
    }
  }

  if (form.dnsMode === "CUSTOM") {
    const primary = form.customDnsPrimary?.trim() ?? "";
    if (primary && ipv4ToInt(primary) == null) {
      issues.push({ field: "customDnsPrimary", message: "Enter a valid primary DNS address." });
    }
    const secondary = form.customDnsSecondary?.trim() ?? "";
    if (secondary && ipv4ToInt(secondary) == null) {
      issues.push({ field: "customDnsSecondary", message: "Enter a valid secondary DNS address." });
    }
  }

  return issues;
}

export function sanitizeNetworkAfterRegionChange(
  form: GpuInstanceFormSchema,
): Partial<GpuInstanceFormSchema> {
  const patch: Partial<GpuInstanceFormSchema> = {};
  const vpcs = getVirtualNetworksForOrganization(form.regionId, form.organizationId);

  if (form.vpcId && !vpcs.some((v) => v.id === form.vpcId)) {
    patch.vpcId = "";
    patch.subnetId = "";
    patch.manualPrivateIp = "";
  }

  if (form.vpcId && form.subnetId) {
    if (!getSubnetsForVpc(form.vpcId, form.regionId).some((s) => s.id === form.subnetId)) {
      patch.subnetId = "";
      patch.manualPrivateIp = "";
    }
  }

  if (!form.vpcId && form.regionId) {
    const def = getDefaultVirtualNetwork(form.regionId, form.organizationId);
    if (def) {
      patch.vpcId = def.id;
      const subnets = getSubnetsForVpc(def.id, form.regionId);
      if (subnets.length === 1) {
        patch.subnetId = subnets[0].id;
      }
    }
  }

  const merged = { ...form, ...patch };
  const publicMode = resolvePublicIpMode(merged);
  if (publicMode === "RESERVED" && merged.reservedPublicIpId) {
    const stillOk = getReservedPublicIps(merged.regionId, merged.organizationId).some(
      (ip) => ip.id === merged.reservedPublicIpId,
    );
    if (!stillOk) {
      patch.reservedPublicIpId = "";
      patch.publicIpMode = "DYNAMIC";
    }
  }

  patch.sshUsername = suggestSshUsername({ ...form, ...patch });

  return patch;
}

export function securityPresetToGroupId(
  preset: GpuInstanceFormSchema["securityPreset"],
): string | undefined {
  if (preset === "PRIVATE_ONLY") {
    return "default-private";
  }
  if (preset === "RESTRICTED_SSH") {
    return "ssh-restricted";
  }
  return undefined;
}

export type NetworkAccessMode = "PRIVATE" | "PUBLIC_SSH";

export function deriveNetworkAccessMode(form: GpuInstanceFormSchema): NetworkAccessMode {
  const publicMode = resolvePublicIpMode(form);
  if (publicMode !== "NONE" || form.publicIpEnabled) {
    return "PUBLIC_SSH";
  }
  if (form.securityPreset === "RESTRICTED_SSH") {
    return "PUBLIC_SSH";
  }
  return "PRIVATE";
}

export function isPublicIpAvailableForRegion(regionId: string): boolean {
  if (!regionId) {
    return false;
  }
  return regionId !== "uae-south-1";
}

export function isValidTrustedSourceCidr(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) {
    return false;
  }
  if (trimmed === "0.0.0.0/0") {
    return false;
  }
  if (!trimmed.includes("/")) {
    return ipv4ToInt(trimmed) != null;
  }
  return parseCidr(trimmed) != null;
}

export function patchForNetworkAccessMode(
  mode: NetworkAccessMode,
  eligibleGroups: SecurityGroupOption[],
  current: GpuInstanceFormSchema,
): Partial<GpuInstanceFormSchema> {
  if (mode === "PRIVATE") {
    const privateGroup =
      eligibleGroups.find((g) => g.id === "default-private") ??
      eligibleGroups.find((g) => !securityGroupAllowsSsh(g));
    return {
      publicIpEnabled: false,
      publicIpMode: "NONE",
      reservedPublicIpId: "",
      securityPreset: "PRIVATE_ONLY",
      securityGroupId: privateGroup?.id ?? current.securityGroupId,
      trustedSourceCidr: "",
    };
  }

  const sshGroup =
    eligibleGroups.find((g) => g.id === "ssh-restricted") ??
    eligibleGroups.find((g) => securityGroupAllowsSsh(g));
  const preserveReserved =
    resolvePublicIpMode(current) === "RESERVED" && current.reservedPublicIpId;

  return {
    publicIpEnabled: true,
    publicIpMode: preserveReserved ? "RESERVED" : "DYNAMIC",
    securityPreset: "RESTRICTED_SSH",
    securityGroupId: sshGroup?.id ?? current.securityGroupId,
  };
}

export type ConnectionStatusKind =
  | "PRIVATE_ACCESS"
  | "PUBLIC_SSH_READY"
  | "SSH_NEEDS_CONFIG"
  | "INCOMPLETE";

export function getConnectionStatus(
  form: GpuInstanceFormSchema,
  securityGroups: SecurityGroupOption[] = DEFAULT_SECURITY_GROUPS,
): ConnectionStatusKind {
  const method = getConnectionMethod(form, securityGroups);
  if (method === "NEEDS_CONFIGURATION") {
    return "INCOMPLETE";
  }
  if (method === "SSH_NOT_PERMITTED") {
    return "SSH_NEEDS_CONFIG";
  }
  if (method === "PUBLIC_SSH") {
    if (!form.trustedSourceCidr?.trim() || !isValidTrustedSourceCidr(form.trustedSourceCidr)) {
      return "INCOMPLETE";
    }
    return "PUBLIC_SSH_READY";
  }
  return "PRIVATE_ACCESS";
}