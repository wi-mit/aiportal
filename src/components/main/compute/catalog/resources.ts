import { MOCK_ORGANIZATION } from "@/components/main/infrastructure/gpu-instances/mock/catalog";
import {
  DEFAULT_SSH_KEYS,
  VPC_OPTIONS,
} from "@/components/main/infrastructure/gpu-instances/mock/catalog";
import type {
  ComputeCapacityReservationMock,
  ComputeFaultDomainOption,
  ComputeNfsFileShareMock,
} from "../mock/types";

export { MOCK_ORGANIZATION, VPC_OPTIONS, DEFAULT_SSH_KEYS };

export const COMPUTE_PLATFORM_IMAGE = {
  label: "Standard GPU Image — Managed by Platform",
  note: "All Compute instances use the platform-approved image.",
} as const;

export const COMPUTE_CONFIDENTIAL_COMPUTING = "enforced" as const;

export const BOOT_VOLUME_DEFAULT_GB = 256;
export const BOOT_VOLUME_MIN_GB = 128;
export const BOOT_VOLUME_MAX_GB = 2048;
export const BOOT_VOLUME_STEP_GB = 64;

export const COMPUTE_FAULT_DOMAINS: ComputeFaultDomainOption[] = [
  { id: "platform-selected", label: "Platform Selected" },
];

/** Demo region: single availability domain (DeFiTech DSO Dubai). */
export const COMPUTE_AVAILABILITY_DOMAIN = {
  id: "me-dubai-3-ad-1",
  shortLabel: "ad 1",
  regionLabel: "DeFiTech DSO Dubai",
  resourceId: "rgjC:me-dubai-3-ad-1",
} as const;

export const DEFAULT_COMPUTE_AVAILABILITY_DOMAIN_ID = COMPUTE_AVAILABILITY_DOMAIN.id;

export function getComputeAvailabilityDomain(id: string) {
  if (id === COMPUTE_AVAILABILITY_DOMAIN.id) {
    return COMPUTE_AVAILABILITY_DOMAIN;
  }
  return undefined;
}

export function formatComputeAvailabilityDomainLabel(id: string): string {
  const ad = getComputeAvailabilityDomain(id);
  return ad ? `${ad.shortLabel} · ${ad.regionLabel}` : id;
}

/** Demo admin-populated NFS catalog — not live National Hypercloud discovery. */
export const COMPUTE_NFS_FILE_SHARES: ComputeNfsFileShareMock[] = [
  {
    id: "fs-training-data",
    name: "ai-training-data",
    exportPath: "/exports/training",
    serverHost: "10.24.2.10",
    regionId: "aiportal-dso-dubai",
    networkId: "production-vpc",
    compartmentId: "proj-gitex-production",
    description: "Shared training datasets for AI workloads.",
    demoCatalog: true,
  },
  {
    id: "nfs-demo-checkpoints",
    name: "model-checkpoints",
    exportPath: "/exports/checkpoints",
    serverHost: "10.24.2.11",
    regionId: "aiportal-dso-dubai",
    networkId: "production-vpc",
    compartmentId: "proj-gitex-production",
    description: "Checkpoint storage for long-running training jobs.",
    demoCatalog: true,
  },
  {
    id: "nfs-interconnect-partner-a",
    name: "partner-tenant-datasets",
    exportPath: "/exports/partner-a",
    serverHost: "10.88.1.20",
    regionId: "aiportal-dso-dubai",
    networkId: "production-vpc",
    compartmentId: "proj-gitex-production",
    description: "Administratively published interconnect export.",
    interconnectLabel: "Tenant interconnect — Partner A",
    demoCatalog: true,
  },
];

export const COMPUTE_CAPACITY_RESERVATIONS: ComputeCapacityReservationMock[] = [
  {
    id: "res-h200-pool-1",
    name: "H200 training pool",
    compartmentId: "proj-gitex-production",
    shapeId: "VM.H200.4gpu",
    available: 2,
  },
];

export const PROTECTED_NFS_MOUNT_PATHS = [
  "/",
  "/bin",
  "/sbin",
  "/usr",
  "/etc",
  "/boot",
  "/dev",
  "/proc",
  "/sys",
];