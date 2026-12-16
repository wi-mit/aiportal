import type {
  GpuOffering,
  GpuReservationMock,
  OrganizationMock,
  OrgGpuQuotaMock,
  OsImage,
  ProjectOption,
  Region,
  SecurityGroupOption,
  SshKeyOption,
  StorageTypeOption,
  TlsCertificateOption,
  SubnetOption,
  VpcOption,
} from "./types";
import {
  DEMO_COMPARTMENT_DISPLAY,
  DEMO_COMPARTMENT_ID,
  DEMO_ORGANIZATION_DISPLAY_NAME,
  DEMO_REGION_ID,
  DEMO_REGION_LABEL,
} from "@/lib/demo-tenancy";
import { mockOpenSshSha256Fingerprint } from "../lib/ssh-key-fingerprint";

export const MOCK_ORGANIZATION: OrganizationMock = {
  id: "org-gitex-001",
  name: DEMO_ORGANIZATION_DISPLAY_NAME,
};

export const MOCK_REGIONS: Region[] = [
  {
    id: DEMO_REGION_ID,
    label: DEMO_REGION_LABEL,
    sampleNote: "Dubai Silicon Oasis",
    enabled: true,
  },
];

export const MOCK_PROJECTS: ProjectOption[] = [
  { id: DEMO_COMPARTMENT_ID, name: DEMO_COMPARTMENT_DISPLAY },
];

/** Demo organization GPU quota — not a live entitlement. */
export const MOCK_ORG_GPU_QUOTA: OrgGpuQuotaMock = {
  limit: 12,
  allocated: 4,
};

/** Reservation records are not wired in this demo; reserved allocation stays disabled. */
export const MOCK_RESERVATIONS: GpuReservationMock[] = [];

/** Demo catalog — availability and prices are illustrative only. */
const DEMO_GPU_OFFERING_IDS = [
  "nvidia-h200-141",
  "nvidia-rtx-pro-6000-blackwell",
  "nvidia-b300",
] as const;

export const GPU_OFFERINGS: GpuOffering[] = [
  {
    id: "nvidia-h200-141",
    name: "NVIDIA H200",
    manufacturer: "NVIDIA",
    model: "H200",
    vramGb: 141,
    description:
      "Hopper Tensor Core GPU with 141 GB HBM3e and 4.8 TB/s memory bandwidth.",
    recommendedWorkload: ["ai_training", "ai_inference"],
    supportedQuantities: [1, 2, 4, 8],
    supportedComputeProfiles: [
      {
        id: "h200-balanced",
        name: "Balanced",
        vcpu: 48,
        ramGb: 192,
        recommendedFor: "LLM fine-tuning and large-batch inference",
        supportedQuantities: [1, 2],
        allocationTypes: ["ON_DEMAND", "PREEMPTIBLE"],
        additionalHourlyPrice: 0.55,
      },
      {
        id: "h200-compute",
        name: "Compute Optimized",
        vcpu: 96,
        ramGb: 384,
        recommendedFor: "Multi-GPU training pools",
        supportedQuantities: [2, 4, 8],
        allocationTypes: ["ON_DEMAND"],
        additionalHourlyPrice: 0.95,
      },
    ],
    supportedAllocationTypes: ["ON_DEMAND", "PREEMPTIBLE", "RESERVED"],
    allocationModes: ["FULL_GPU"],
    regionIds: ["aiportal-dso-dubai"],
    available: true,
    demoHourlyPrice: 0,
    preemptiblePriceFactor: 0.65,
    currency: "AED",
  },
  {
    id: "nvidia-rtx-pro-6000-blackwell",
    name: "NVIDIA RTX PRO 6000 Blackwell",
    manufacturer: "NVIDIA",
    model: "RTX PRO 6000",
    vramGb: 96,
    description:
      "Blackwell professional GPU with 96 GB GDDR7 ECC and 1.79 TB/s bandwidth.",
    recommendedWorkload: ["ai_inference", "development", "general"],
    supportedQuantities: [1, 2, 4],
    supportedComputeProfiles: [
      {
        id: "rtxpro-balanced",
        name: "Balanced",
        vcpu: 24,
        ramGb: 96,
        recommendedFor: "Design, visualization, and AI development",
        supportedQuantities: [1, 2],
        allocationTypes: ["ON_DEMAND", "PREEMPTIBLE"],
        additionalHourlyPrice: 0.4,
      },
      {
        id: "rtxpro-compute",
        name: "Compute Optimized",
        vcpu: 48,
        ramGb: 192,
        recommendedFor: "Higher-throughput workstation GPU workloads",
        supportedQuantities: [1, 2, 4],
        allocationTypes: ["ON_DEMAND"],
        additionalHourlyPrice: 0.65,
      },
    ],
    supportedAllocationTypes: ["ON_DEMAND", "PREEMPTIBLE"],
    allocationModes: ["FULL_GPU"],
    regionIds: ["aiportal-dso-dubai"],
    regionAvailability: {
      "aiportal-dso-dubai": {
        status: "LIMITED",
        maxQuantity: 2,
        note: "Limited professional workstation capacity in DeFiTech DSO Dubai.",
      },
    },
    available: true,
    demoHourlyPrice: 0,
    preemptiblePriceFactor: 0.65,
    currency: "AED",
  },
  {
    id: "nvidia-b300",
    name: "NVIDIA B300",
    manufacturer: "NVIDIA",
    model: "B300",
    vramGb: 288,
    description:
      "Blackwell Ultra data-center GPU with 288 GB HBM3e and 8 TB/s bandwidth.",
    recommendedWorkload: ["ai_training", "ai_inference"],
    supportedQuantities: [1, 2, 4, 8],
    supportedComputeProfiles: [
      {
        id: "b300-balanced",
        name: "Balanced",
        vcpu: 128,
        ramGb: 512,
        recommendedFor: "Trillion-parameter models (when available)",
        supportedQuantities: [1, 2],
        allocationTypes: ["ON_DEMAND"],
        additionalHourlyPrice: 1.25,
      },
    ],
    supportedAllocationTypes: ["ON_DEMAND"],
    allocationModes: ["FULL_GPU"],
    regionIds: ["aiportal-dso-dubai"],
    available: false,
    comingSoon: true,
    availabilityNote: "Blackwell Ultra capacity is coming soon to DeFiTech DSO Dubai.",
    demoHourlyPrice: 0,
    currency: "AED",
  },
];

export const OS_IMAGES: OsImage[] = [
  {
    id: "ubuntu-22-04",
    name: "Ubuntu 22.04 LTS",
    category: "os",
    version: "22.04",
    description: "Long-term support Ubuntu for GPU workloads.",
    gpuOfferingIds: [...DEMO_GPU_OFFERING_IDS],
    driverCuda: "CUDA 12.x ready",
  },
  {
    id: "ubuntu-24-04",
    name: "Ubuntu 24.04 LTS",
    category: "os",
    version: "24.04",
    description: "Latest LTS with updated kernel for accelerators.",
    gpuOfferingIds: [...DEMO_GPU_OFFERING_IDS],
    driverCuda: "CUDA 12.x ready",
  },
  {
    id: "rocky-9",
    name: "Rocky Linux 9",
    category: "os",
    version: "9.3",
    description: "Enterprise Linux compatible image.",
    gpuOfferingIds: ["nvidia-h200-141", "nvidia-rtx-pro-6000-blackwell"],
  },
  {
    id: "cuda-ubuntu",
    name: "CUDA-ready Ubuntu Image",
    category: "ai",
    version: "22.04-cuda",
    description: "Pre-installed NVIDIA drivers and CUDA toolkit.",
    gpuOfferingIds: [...DEMO_GPU_OFFERING_IDS],
    driverCuda: "CUDA 12.2",
  },
  {
    id: "pytorch-dev",
    name: "PyTorch Development Image",
    category: "ai",
    version: "2.2",
    description: "PyTorch stack for experimentation.",
    gpuOfferingIds: ["nvidia-h200-141", "nvidia-rtx-pro-6000-blackwell"],
    driverCuda: "CUDA 12.1",
  },
  {
    id: "tensorflow-dev",
    name: "TensorFlow Development Image",
    category: "ai",
    version: "2.15",
    description: "TensorFlow with GPU support.",
    gpuOfferingIds: ["nvidia-h200-141", "nvidia-rtx-pro-6000-blackwell"],
    driverCuda: "CUDA 12.0",
  },
];

export const IMAGE_VERSIONS: Record<string, string[]> = {
  "ubuntu-22-04": ["22.04.4", "22.04.3"],
  "ubuntu-24-04": ["24.04.1"],
  "rocky-9": ["9.3", "9.2"],
  "cuda-ubuntu": ["12.2", "12.1"],
  "pytorch-dev": ["2.2.1", "2.1.0"],
  "tensorflow-dev": ["2.15.0"],
};

export const STORAGE_TYPES: StorageTypeOption[] = [
  {
    id: "standard-ssd",
    label: "Standard SSD",
    minBootGb: 50,
    maxBootGb: 2000,
    demoHourlyPerGb: 0,
    description: "General-purpose persistent storage for the OS and applications.",
    regionIds: ["aiportal-dso-dubai"],
    sizeIncrementGb: 1,
    available: true,
    performanceHint: "Balanced IOPS",
  },
  {
    id: "premium-ssd",
    label: "Premium SSD",
    minBootGb: 50,
    maxBootGb: 4000,
    demoHourlyPerGb: 0,
    description: "Higher-performance storage for stronger disk I/O.",
    regionIds: ["aiportal-dso-dubai"],
    sizeIncrementGb: 1,
    available: true,
    performanceHint: "Enhanced IOPS",
  },
  {
    id: "nvme",
    label: "High-Performance NVMe",
    minBootGb: 100,
    maxBootGb: 8000,
    demoHourlyPerGb: 0,
    description: "Storage optimized for supported high-throughput workloads.",
    regionIds: ["aiportal-dso-dubai"],
    sizeIncrementGb: 10,
    available: true,
    performanceHint: "High throughput",
  },
];

export const VPC_OPTIONS: VpcOption[] = [
  {
    id: "production-vpc",
    name: "production-vpc",
    displayName: "GITEX Production Network",
    organizationId: MOCK_ORGANIZATION.id,
    regionIds: ["aiportal-dso-dubai"],
    cidr: "10.24.0.0/16",
    status: "ACTIVE",
    isDefault: true,
  },
  {
    id: "development-vpc",
    name: "development-vpc",
    displayName: "AI Development Network",
    organizationId: MOCK_ORGANIZATION.id,
    regionIds: ["aiportal-dso-dubai"],
    cidr: "10.10.0.0/16",
    status: "ACTIVE",
  },
];

export const SUBNET_OPTIONS: SubnetOption[] = [
  {
    id: "prod-private-a",
    vpcId: "production-vpc",
    name: "prod-private-a",
    displayName: "Private Subnet A",
    regionId: "aiportal-dso-dubai",
    cidr: "10.24.1.0/24",
    availabilityZone: "aiportal-dso-dubai-a",
    availableAddressCount: 198,
    status: "AVAILABLE",
  },
  {
    id: "prod-private-b",
    vpcId: "production-vpc",
    name: "prod-private-b",
    displayName: "Private Subnet B",
    regionId: "aiportal-dso-dubai",
    cidr: "10.24.2.0/24",
    availabilityZone: "aiportal-dso-dubai-b",
    availableAddressCount: 210,
    status: "AVAILABLE",
  },
  {
    id: "dev-private-a",
    vpcId: "development-vpc",
    name: "dev-private-a",
    displayName: "Development Subnet A",
    regionId: "aiportal-dso-dubai",
    cidr: "10.10.1.0/24",
    availabilityZone: "aiportal-dso-dubai-c",
    availableAddressCount: 180,
    status: "AVAILABLE",
  },
  {
    id: "dev-private-c",
    vpcId: "development-vpc",
    name: "dev-private-c",
    displayName: "Development Subnet C",
    regionId: "aiportal-dso-dubai",
    cidr: "10.10.5.0/24",
    availabilityZone: "aiportal-dso-dubai-d",
    availableAddressCount: 200,
    status: "AVAILABLE",
  },
];

export const DEFAULT_SECURITY_GROUPS: SecurityGroupOption[] = [
  {
    id: "default-private",
    name: "Default Secure Access",
    description: "No direct inbound public access. Use private connectivity.",
    organizationId: MOCK_ORGANIZATION.id,
    networkId: "*",
    isPlatformManaged: true,
    editable: false,
    inboundRules: [],
    outboundSummary: "Allow outbound to platform services.",
  },
  {
    id: "ssh-restricted",
    name: "SSH Restricted Access",
    description: "SSH from specified trusted CIDR ranges.",
    organizationId: MOCK_ORGANIZATION.id,
    networkId: "*",
    isPlatformManaged: false,
    editable: true,
    inboundRules: [
      {
        id: "rule-ssh",
        protocol: "TCP",
        fromPort: 22,
        toPort: 22,
        sourceCidr: "203.0.113.0/24",
        description: "SSH access",
      },
    ],
    outboundSummary: "Allow outbound.",
  },
  {
    id: "web-app",
    name: "AI Development Security Group",
    description: "Application ports with restricted administrative access.",
    organizationId: MOCK_ORGANIZATION.id,
    networkId: "*",
    isPlatformManaged: false,
    editable: true,
    inboundRules: [
      {
        id: "rule-https",
        protocol: "TCP",
        fromPort: 443,
        toPort: 443,
        sourceCidr: "10.0.0.0/8",
        description: "HTTPS internal",
      },
    ],
    outboundSummary: "Allow outbound.",
  },
];

export const MOCK_TLS_CERTIFICATES: TlsCertificateOption[] = [
  {
    id: "cert-wildcard-demo",
    organizationId: MOCK_ORGANIZATION.id,
    name: "customer-wildcard",
    domains: ["*.customer.com", "customer.com"],
    expiresAt: "2026-12-01",
    status: "ACTIVE",
  },
  {
    id: "cert-app-demo",
    organizationId: MOCK_ORGANIZATION.id,
    name: "ai-app-production",
    domains: ["ai.customer.com", "api.customer.com"],
    expiresAt: "2026-06-15",
    status: "ACTIVE",
  },
];

export const DEFAULT_SSH_KEYS: SshKeyOption[] = [
  {
    id: "ops-laptop",
    organizationId: MOCK_ORGANIZATION.id,
    name: "development-laptop",
    publicKey:
      "ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIG8pRx2mK4nLt9VqW3yZaBcDeFgH1jK5lN7pQ0rS4uV6w user@laptop",
    keyType: "ed25519",
    fingerprint: mockOpenSshSha256Fingerprint("ops-laptop"),
    createdAt: "2025-08-12",
  },
];
