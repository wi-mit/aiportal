export type GpuAllocationMode = "FULL_GPU" | "PARTITION";

export type GpuAvailability =
  | "AVAILABLE"
  | "LIMITED"
  | "UNAVAILABLE"
  | "RESTRICTED"
  | "UNKNOWN"
  | "COMING_SOON";

export type AllocationType = "ON_DEMAND" | "RESERVED" | "PREEMPTIBLE";

export interface RegionGpuAvailability {
  status: GpuAvailability;
  maxQuantity?: number;
  note?: string;
}

export interface GpuReservationMock {
  id: string;
  organizationId: string;
  label: string;
  gpuOfferingId: string;
  reservedQuantity: number;
  availableQuantity: number;
  period: string;
}

export interface OrgGpuQuotaMock {
  limit: number;
  allocated: number;
}

export type InstanceLifecycleStatus =
  | "running"
  | "stopped"
  | "provisioning"
  | "failed"
  | "starting"
  | "stopping"
  | "restarting"
  | "deleting";

export type InstanceActivityCategory =
  | "lifecycle"
  | "storage"
  | "networking"
  | "access"
  | "endpoints"
  | "system";

export type InstanceActivityOutcome =
  | "success"
  | "info"
  | "warning"
  | "error"
  | "in_progress";

export interface InstanceActivityEvent {
  id: string;
  category: InstanceActivityCategory;
  title: string;
  description?: string;
  timestamp: string;
  status: InstanceActivityOutcome;
  initiator?: string;
  details?: string;
}

export type InstanceEndpointStatus =
  | "pending_config"
  | "pending_dns"
  | "pending_cert"
  | "waiting_app"
  | "active"
  | "error"
  | "disabled";

export interface InstanceEndpointRecord {
  id: string;
  name: string;
  hostname: string;
  applicationPort: number;
  exposureType: "PUBLIC" | "PRIVATE";
  backendProtocol: "HTTP" | "HTTPS";
  tlsMode: "MANAGED" | "EXISTING" | "CUSTOM" | "";
  certificateId?: string;
  redirectHttps: boolean;
  healthPath?: string;
  status: InstanceEndpointStatus;
  dnsVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AttachedVolumeRecord extends AdditionalVolume {
  attachmentStatus: "attached" | "detached" | "pending";
}

export interface InstanceTelemetrySnapshot {
  gpuUtilPct: number;
  gpuMemUsedGb: number;
  cpuUtilPct: number;
  ramUsedGb: number;
  updatedAt: string;
  seed: number;
}

export interface TlsCertificateOption {
  id: string;
  organizationId: string;
  name: string;
  domains: string[];
  expiresAt: string;
  status: "ACTIVE" | "PENDING" | "EXPIRED";
}

export type WorkloadType =
  | "ai_training"
  | "ai_inference"
  | "development"
  | "general";

export interface GpuComputeProfile {
  id: string;
  name: string;
  vcpu: number;
  ramGb: number;
  recommendedFor?: string;
  supportedQuantities: number[];
  allocationTypes: AllocationType[];
  /** Demo add-on when CPU/RAM is billed separately from GPU SKU. */
  additionalHourlyPrice?: number;
}

export interface GpuOffering {
  id: string;
  name: string;
  manufacturer: string;
  model: string;
  vramGb: number;
  description?: string;
  recommendedWorkload: WorkloadType[];
  supportedQuantities: number[];
  supportedComputeProfiles: GpuComputeProfile[];
  supportedAllocationTypes?: AllocationType[];
  allocationModes: GpuAllocationMode[];
  regionIds: string[];
  regionAvailability?: Record<string, RegionGpuAvailability>;
  available: boolean;
  /** Demo catalog — selectable when capacity arrives. */
  comingSoon?: boolean;
  availabilityNote?: string;
  /** Demo pricing only — not a real invoice rate. */
  demoHourlyPrice?: number;
  preemptiblePriceFactor?: number;
  currency?: string;
}

export interface Region {
  id: string;
  label: string;
  sampleNote: string;
  enabled: boolean;
  /** Shown in region picker when the location is not yet selectable. */
  comingSoon?: boolean;
}

export interface ProjectOption {
  id: string;
  name: string;
}

export interface OrganizationMock {
  id: string;
  name: string;
}

export interface OsImage {
  id: string;
  name: string;
  category: "os" | "ai";
  version: string;
  description: string;
  gpuOfferingIds: string[];
  driverCuda?: string;
}

export interface StorageTypeOption {
  id: string;
  label: string;
  minBootGb: number;
  maxBootGb: number;
  demoHourlyPerGb?: number;
  description?: string;
  regionIds?: string[];
  sizeIncrementGb?: number;
  available?: boolean;
  performanceHint?: string;
}

export type FirewallProtocol = "TCP" | "UDP" | "ICMP";

export interface FirewallRuleMock {
  id: string;
  protocol: FirewallProtocol;
  fromPort?: number;
  toPort?: number;
  sourceCidr?: string;
  description?: string;
}

export interface VpcOption {
  id: string;
  name: string;
  displayName: string;
  organizationId: string;
  regionIds: string[];
  cidr?: string;
  status: "ACTIVE" | "INACTIVE";
  isDefault?: boolean;
}

export interface SubnetOption {
  id: string;
  vpcId: string;
  name: string;
  displayName: string;
  regionId: string;
  cidr: string;
  availabilityZone?: string;
  availableAddressCount?: number;
  status: "AVAILABLE" | "UNAVAILABLE";
}

export interface SecurityGroupOption {
  id: string;
  name: string;
  description: string;
  organizationId: string;
  /** `"*"` matches any VPC in demo catalog */
  networkId: string;
  isPlatformManaged: boolean;
  editable: boolean;
  inboundRules: FirewallRuleMock[];
  outboundSummary?: string;
}

export interface SshKeyOption {
  id: string;
  organizationId: string;
  name: string;
  publicKey: string;
  keyType?: string;
  fingerprint?: string;
  createdAt?: string;
  description?: string;
}

export interface AdditionalVolume {
  id: string;
  source: "NEW" | "EXISTING";
  name: string;
  existingVolumeId?: string;
  sizeGb: number;
  storageTypeId: string;
  deleteOnTermination: boolean;
  attachmentMode: "READ_WRITE" | "READ_ONLY";
  mountPath: string;
  autoMount: boolean;
}

export interface GpuInstanceFormValues {
  instanceName: string;
  organizationId: string;
  projectId: string;
  regionId: string;
  workloadType: WorkloadType | "";
  description: string;
  gpuOfferingId: string;
  gpuQuantity: number;
  configMode: "recommended" | "custom";
  computeProfileId: string;
  allocationType: AllocationType;
  reservationId?: string;
  preemptibleAcknowledged: boolean;
  allocationMode: GpuAllocationMode;
  imageCategory: "os" | "ai";
  imageId: string;
  imageVersion: string;
  startupScript: string;
  hostname: string;
  bootDiskSizeGb: number;
  bootDiskTypeId: string;
  diskEncryptionEnabled: boolean;
  additionalStorageEnabled: boolean;
  additionalVolumes: AdditionalVolume[];
  snapshotsEnabled: boolean;
  snapshotFrequency: string;
  vpcId: string;
  subnetId: string;
  publicIpEnabled: boolean;
  securityGroupId: string;
  sshKeyId: string;
  customHostname: string;
  highSpeedNetwork: boolean;
  termsAccepted: boolean;
}

import type { GpuInstanceFormSchema } from "../lib/schema";

export interface GpuInstanceRecord {
  id: string;
  createdAt: string;
  updatedAt?: string;
  status: InstanceLifecycleStatus;
  privateIp?: string;
  publicIp?: string;
  form: GpuInstanceFormSchema;
  provisioning?: {
    stageIndex: number;
    failed: boolean;
    completedAt?: string;
    failureMessage?: string;
    /** Mock simulation: per-stage delay (ms). */
    stageMs?: number;
    /** Launch dialog: standard (~30s) vs vip extended (~2m) demo. */
    demoPace?: "standard" | "fast" | "vip";
  };
  activity?: InstanceActivityEvent[];
  runtimeVolumes?: AttachedVolumeRecord[];
  endpoints?: InstanceEndpointRecord[];
  telemetry?: InstanceTelemetrySnapshot;
  lifecycleBusy?: boolean;
  pendingApproval?: {
    requestId: string;
    action: "stop" | "delete";
  };
}

export const PROVISIONING_STAGES = [
  "validating",
  "reserving",
  "allocating",
  "configuring",
  "initializing",
  "healthChecks",
  "ready",
] as const;

export type ProvisioningStageId = (typeof PROVISIONING_STAGES)[number];
