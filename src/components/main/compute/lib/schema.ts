import { z } from "zod";
import {
  BOOT_VOLUME_DEFAULT_GB,
  DEFAULT_COMPUTE_AVAILABILITY_DOMAIN_ID,
} from "../catalog/resources";
import {
  DEMO_COMPUTE_PRIVATE_IPV4,
  DEMO_COMPUTE_PRIVATE_IPV4_OCID,
  DEMO_COMPUTE_SUBNET_OCID,
  suggestTimestampedNetworkName,
} from "./network-step-utils";

export const COMPUTE_WIZARD_STEPS = [
  "basic",
  "shape",
  "networking",
  "storage",
  "review",
] as const;

export type ComputeWizardStepId = (typeof COMPUTE_WIZARD_STEPS)[number];

export const PRIMARY_NETWORK_MODES = [
  "existing_vcn",
  "create_vcn",
  "subnet_ocid",
] as const;

export type PrimaryNetworkMode = (typeof PRIMARY_NETWORK_MODES)[number];

export const SUBNET_MODES = ["existing_subnet", "create_public_subnet"] as const;

export type SubnetMode = (typeof SUBNET_MODES)[number];

const placementRuleSchema = z.object({
  id: z.string(),
  priority: z.number().int().positive(),
  relationType: z.enum(["AFFINITY", "ANTI_AFFINITY"]),
  targetInstanceId: z.string().min(1),
});

const nfsMountSchema = z.object({
  fileShareId: z.string().min(1),
  guestMountPoint: z.string().min(1),
  accessMode: z.enum(["read_write", "read_only"]),
});

const tagSchema = z.object({
  namespace: z.string().optional(),
  key: z.string().min(1),
  value: z.string(),
});

const cloudInitModeSchema = z.enum(["none", "paste", "upload"]);

export const computeInstanceFormSchema = z.object({
  instanceName: z
    .string()
    .min(1)
    .max(64)
    .regex(/^[a-zA-Z][a-zA-Z0-9._-]*$/, "invalidName"),
  availabilityDomainId: z.literal(DEFAULT_COMPUTE_AVAILABILITY_DOMAIN_ID),
  compartmentId: z.string().min(1),
  shapeId: z.string().min(1),
  capacityType: z.enum([
    "ON_DEMAND",
    "PREEMPTIBLE",
    "CAPACITY_RESERVATION",
    "AFFINITY",
  ]),
  capacityReservationCompartmentId: z.string().optional(),
  capacityReservationId: z.string().optional(),
  preemptibleDeleteBootOnReclaim: z.boolean(),
  placementPreferences: z.array(placementRuleSchema),
  placementPreferencesEnabled: z.boolean(),
  placementAntiAffinity: z.boolean(),
  placementResident: z.boolean(),
  placementCoResident: z.boolean(),
  faultDomainId: z.string().optional(),
  vnicName: z.string().max(64).optional(),
  primaryNetworkMode: z.enum(PRIMARY_NETWORK_MODES),
  subnetMode: z.enum(SUBNET_MODES),
  vcnCompartmentId: z.string().optional(),
  vpcId: z.string(),
  subnetCompartmentId: z.string().optional(),
  subnetId: z.string(),
  newVcnName: z.string().optional(),
  newVcnCompartmentId: z.string().optional(),
  newSubnetName: z.string().optional(),
  newSubnetCompartmentId: z.string().optional(),
  newSubnetCidr: z.string().optional(),
  subnetOcid: z.string().optional(),
  privateIpv4Mode: z.enum(["auto", "manual", "ocid"]),
  privateIpv4Manual: z.string().optional(),
  privateIpv4Ocid: z.string().optional(),
  assignPublicIpv4: z.boolean(),
  useNsg: z.boolean(),
  nsgIds: z.array(z.string()),
  privateDnsEnabled: z.boolean(),
  fqdn: z.string().optional(),
  sshKeyMode: z.enum(["generate", "upload", "paste", "none", "existing"]),
  sshKeyId: z.string().optional(),
  sshPublicKeyPaste: z.string().optional(),
  bootVolumeSizeGb: z.number().int().positive(),
  bootVolumeEncryptionLabel: z.string(),
  nfsMounts: z.array(nfsMountSchema),
  tags: z.array(tagSchema),
  cloudInitMode: cloudInitModeSchema,
  cloudInitScript: z.string().optional(),
  maintenancePolicy: z.string().optional(),
  templateConfigurationId: z.string().optional(),
  termsAccepted: z.boolean(),
});

export type ComputeInstanceFormValues = z.infer<typeof computeInstanceFormSchema>;

export function buildDefaultComputeFormValues(
  compartmentId: string,
): ComputeInstanceFormValues {
  return {
    instanceName: "gpu-compute-prod-01",
    availabilityDomainId: DEFAULT_COMPUTE_AVAILABILITY_DOMAIN_ID,
    compartmentId,
    shapeId: "VM.H200.2gpu",
    capacityType: "ON_DEMAND",
    capacityReservationCompartmentId: "",
    capacityReservationId: "",
    preemptibleDeleteBootOnReclaim: false,
    placementPreferences: [],
    placementPreferencesEnabled: false,
    placementAntiAffinity: false,
    placementResident: false,
    placementCoResident: false,
    faultDomainId: "platform-selected",
    vnicName: "prod-01-vnic",
    primaryNetworkMode: "existing_vcn",
    subnetMode: "existing_subnet",
    vcnCompartmentId: compartmentId,
    vpcId: "production-vpc",
    subnetCompartmentId: compartmentId,
    subnetId: "prod-private-a",
    newVcnName: suggestTimestampedNetworkName("vcn"),
    newVcnCompartmentId: compartmentId,
    newSubnetName: suggestTimestampedNetworkName("subnet"),
    newSubnetCompartmentId: compartmentId,
    newSubnetCidr: "10.0.0.0/24",
    subnetOcid: DEMO_COMPUTE_SUBNET_OCID,
    privateIpv4Mode: "auto",
    privateIpv4Manual: DEMO_COMPUTE_PRIVATE_IPV4,
    privateIpv4Ocid: DEMO_COMPUTE_PRIVATE_IPV4_OCID,
    assignPublicIpv4: false,
    useNsg: false,
    nsgIds: [],
    privateDnsEnabled: true,
    fqdn: "prod-01.internal",
    sshKeyMode: "generate",
    sshKeyId: "ops-laptop",
    sshPublicKeyPaste: "",
    bootVolumeSizeGb: BOOT_VOLUME_DEFAULT_GB,
    bootVolumeEncryptionLabel: "Platform-managed encryption",
    nfsMounts: [
      {
        fileShareId: "fs-training-data",
        guestMountPoint: "/mnt/training-data",
        accessMode: "read_write",
      },
    ],
    tags: [
      { namespace: "tnhc", key: "environment", value: "production" },
      { key: "cost-center", value: "ai-research" },
    ],
    cloudInitMode: "none",
    cloudInitScript: "",
    maintenancePolicy: "platform-default",
    termsAccepted: false,
  };
}

export const computeStepFieldMap: Record<
  ComputeWizardStepId,
  (keyof ComputeInstanceFormValues)[]
> = {
  basic: [
    "instanceName",
    "compartmentId",
    "availabilityDomainId",
    "tags",
    "capacityType",
    "capacityReservationCompartmentId",
    "capacityReservationId",
    "preemptibleDeleteBootOnReclaim",
    "placementPreferences",
    "placementPreferencesEnabled",
    "placementAntiAffinity",
    "placementResident",
    "placementCoResident",
    "faultDomainId",
  ],
  shape: ["shapeId"],
  networking: [
    "vnicName",
    "primaryNetworkMode",
    "subnetMode",
    "vcnCompartmentId",
    "vpcId",
    "subnetCompartmentId",
    "subnetId",
    "newVcnName",
    "newVcnCompartmentId",
    "newSubnetName",
    "newSubnetCompartmentId",
    "newSubnetCidr",
    "subnetOcid",
    "privateIpv4Mode",
    "privateIpv4Manual",
    "privateIpv4Ocid",
    "assignPublicIpv4",
    "useNsg",
    "nsgIds",
    "privateDnsEnabled",
    "fqdn",
    "sshKeyMode",
    "sshKeyId",
    "sshPublicKeyPaste",
  ],
  storage: ["bootVolumeSizeGb", "bootVolumeEncryptionLabel", "nfsMounts"],
  review: ["termsAccepted"],
};