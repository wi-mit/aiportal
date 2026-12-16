export type EnvironmentType =
  | "UBUNTU_CUDA"
  | "PYTORCH"
  | "TENSORFLOW"
  | "CUSTOM_VM"
  | "CUSTOM_CONTAINER";

export type EnvironmentStatus = "PUBLISHED" | "DEPRECATED" | "UNAVAILABLE";

export type CompatibilityStatus = "COMPATIBLE" | "INCOMPATIBLE" | "UNKNOWN" | "UNAVAILABLE";

export interface EnvironmentImageVersion {
  id: string;
  label: string;
  digest?: string;
  gpuDriverVersion?: string;
  cudaVersion?: string;
  pythonVersion?: string;
  frameworkVersion?: string;
  status: EnvironmentStatus;
}

export interface EnvironmentCatalogEntry {
  id: string;
  displayName: string;
  type: EnvironmentType;
  osId: string;
  osName: string;
  osVersion: string;
  architecture: string;
  bootImageKey: string;
  imageCategory: "os" | "ai";
  minimumBootDiskGb: number;
  supportedGpuOfferingIds: string[];
  supportedRegionIds: string[];
  gpuDriverVersion?: string;
  cudaVersion?: string;
  pythonVersion?: string;
  frameworkName?: string;
  frameworkVersion?: string;
  containerRuntime?: string;
  installMethod?: string;
  logoPath?: string;
  isRecommended?: boolean;
  status: EnvironmentStatus;
  versions: EnvironmentImageVersion[];
}

export interface EnvironmentOsOption {
  id: string;
  label: string;
  osName: string;
  osVersion: string;
}