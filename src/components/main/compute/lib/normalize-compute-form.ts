import { DEFAULT_SSH_KEYS } from "../catalog/resources";
import { collapsePlacementEarlyAccessSelection } from "./placement-early-access";
import {
  DEMO_COMPUTE_PRIVATE_IPV4,
  DEMO_COMPUTE_PRIVATE_IPV4_OCID,
  DEMO_COMPUTE_SUBNET_OCID,
  suggestTimestampedNetworkName,
} from "./network-step-utils";
import type { ComputeInstanceFormValues } from "./schema";

/** Maps legacy Affinity capacity + preserves saved placement rule arrays in drafts. */
export function normalizeComputeFormValues(
  values: ComputeInstanceFormValues,
): ComputeInstanceFormValues {
  const placementPreferences = values.placementPreferences ?? [];
  let capacityType = values.capacityType;
  let placementPreferencesEnabled = values.placementPreferencesEnabled ?? false;
  let placementAntiAffinity = values.placementAntiAffinity ?? false;
  let placementResident = values.placementResident ?? false;
  let placementCoResident = values.placementCoResident ?? false;

  if (capacityType === "AFFINITY") {
    capacityType = "ON_DEMAND";
    placementPreferencesEnabled = true;
  } else if (
    placementPreferences.length > 0 &&
    !("placementPreferencesEnabled" in values)
  ) {
    placementPreferencesEnabled = true;
  }

  placementResident = false;
  placementCoResident = false;

  const placementFlags = collapsePlacementEarlyAccessSelection({
    placementAntiAffinity,
    placementResident,
    placementCoResident,
  });
  placementAntiAffinity = placementFlags.placementAntiAffinity;

  const compartmentId = values.compartmentId ?? "";
  let primaryNetworkMode = values.primaryNetworkMode ?? "existing_vcn";
  let subnetMode = values.subnetMode ?? "existing_subnet";
  let sshKeyMode = values.sshKeyMode ?? "generate";
  let sshPublicKeyPaste = values.sshPublicKeyPaste ?? "";

  if (!("primaryNetworkMode" in values)) {
    primaryNetworkMode = "existing_vcn";
    subnetMode = "existing_subnet";
  }

  if (sshKeyMode === "existing") {
    sshKeyMode = "generate";
    if (!sshPublicKeyPaste && values.sshKeyId) {
      const saved = DEFAULT_SSH_KEYS.find((k) => k.id === values.sshKeyId);
      if (saved?.publicKey) {
        sshPublicKeyPaste = saved.publicKey;
      }
    }
  }

  const privateIpv4Mode = values.privateIpv4Mode ?? "auto";

  return {
    ...values,
    capacityType,
    placementPreferences,
    placementPreferencesEnabled,
    placementAntiAffinity,
    placementResident,
    placementCoResident,
    faultDomainId: values.faultDomainId ?? "platform-selected",
    primaryNetworkMode,
    subnetMode,
    vcnCompartmentId: values.vcnCompartmentId ?? compartmentId,
    vpcId: values.vpcId ?? "",
    subnetCompartmentId: values.subnetCompartmentId ?? compartmentId,
    subnetId: values.subnetId ?? "",
    newVcnName: values.newVcnName ?? suggestTimestampedNetworkName("vcn"),
    newVcnCompartmentId: values.newVcnCompartmentId ?? compartmentId,
    newSubnetName: values.newSubnetName ?? suggestTimestampedNetworkName("subnet"),
    newSubnetCompartmentId: values.newSubnetCompartmentId ?? compartmentId,
    newSubnetCidr: values.newSubnetCidr ?? "10.0.0.0/24",
    subnetOcid: (() => {
      const raw = values.subnetOcid?.trim() ?? "";
      if (primaryNetworkMode === "subnet_ocid") {
        if (!raw || raw.length > 64 || raw.includes("prodprivateaaaa")) {
          return DEMO_COMPUTE_SUBNET_OCID;
        }
        return raw;
      }
      return raw;
    })(),
    privateIpv4Mode,
    privateIpv4Manual:
      values.privateIpv4Manual?.trim() ||
      (privateIpv4Mode === "manual" ? DEMO_COMPUTE_PRIVATE_IPV4 : ""),
    privateIpv4Ocid: (() => {
      const raw = values.privateIpv4Ocid?.trim() ?? "";
      if (privateIpv4Mode === "ocid") {
        if (!raw || raw.length > 64 || raw.includes("demoprivateip")) {
          return DEMO_COMPUTE_PRIVATE_IPV4_OCID;
        }
        return raw;
      }
      return raw;
    })(),
    useNsg: values.useNsg ?? (values.nsgIds?.length ?? 0) > 0,
    nsgIds: values.nsgIds ?? [],
    sshKeyMode,
    sshPublicKeyPaste,
    termsAccepted: values.termsAccepted ?? false,
  };
}