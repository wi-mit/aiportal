import { MOCK_ORGANIZATION } from "./catalog";

export const DEMO_DYNAMIC_PUBLIC_IP_HOURLY = 0.05;
export const DEMO_RESERVED_PUBLIC_IP_HOURLY = 0.08;

export const NETWORK_RESERVED_GATEWAY_OCTETS = [0, 1, 255];

export interface ReservedPublicIpMock {
  id: string;
  organizationId: string;
  regionId: string;
  label: string;
  address: string;
  status: "AVAILABLE" | "ATTACHED";
}

export const MOCK_RESERVED_PUBLIC_IPS: ReservedPublicIpMock[] = [
  {
    id: "pip-prod-1",
    organizationId: MOCK_ORGANIZATION.id,
    regionId: "aiportal-dso-dubai",
    label: "edge-inference-01",
    address: "203.0.113.14",
    status: "AVAILABLE",
  },
  {
    id: "pip-prod-2",
    organizationId: MOCK_ORGANIZATION.id,
    regionId: "aiportal-dso-dubai",
    label: "training-public",
    address: "203.0.113.28",
    status: "AVAILABLE",
  },
];

export interface AllocatedPrivateIpMock {
  subnetId: string;
  address: string;
}

export const MOCK_ALLOCATED_PRIVATE_IPS: AllocatedPrivateIpMock[] = [
  { subnetId: "prod-private-a", address: "10.24.1.42" },
  { subnetId: "prod-private-a", address: "10.24.1.100" },
  { subnetId: "dev-private-a", address: "10.10.1.50" },
];

export const PROTECTED_MOUNT_PATHS_NETWORK = ["/", "/bin", "/sbin", "/usr", "/etc"];