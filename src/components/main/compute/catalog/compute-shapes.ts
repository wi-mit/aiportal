export type ComputeResourceType = "virtual_machine" | "bare_metal";
export type ComputeGpuModel = "NVIDIA H200" | "NVIDIA RTX 6000 Pro";
export type ComputeGpuVendor = "NVIDIA";

export interface ComputeShape {
  id: string;
  displayName: string;
  resourceType: ComputeResourceType;
  gpuVendor: ComputeGpuVendor;
  gpuModel: ComputeGpuModel;
  gpuQuantity: number;
  cpuVendor: "AMD";
  cpuFamily: "Turin";
  cpuTopology: string;
  totalCpuCores: number;
  memoryGB: number;
  northSouthBandwidth: string;
  eastWestBandwidth: string;
  networkDeviceDetails?: string;
  gpuInterconnectDetails?: string;
  noOversubscription?: boolean;
  availabilityKnown: boolean;
  availabilityLabel?: string;
}

export const COMPUTE_SHAPES: ComputeShape[] = [
  {
    id: "BM.H200.8gpu",
    displayName: "BM.H200.8gpu",
    resourceType: "bare_metal",
    gpuVendor: "NVIDIA",
    gpuModel: "NVIDIA H200",
    gpuQuantity: 8,
    cpuVendor: "AMD",
    cpuFamily: "Turin",
    cpuTopology: "2 × 64-core AMD Turin",
    totalCpuCores: 128,
    memoryGB: 1536,
    northSouthBandwidth: "2 × BlueField 3220",
    eastWestBandwidth: "4 × BlueField 3140H",
    networkDeviceDetails:
      "2 × BlueField 3220 for north-south · 4 × BlueField 3140H for east-west",
    gpuInterconnectDetails: "2 sets of NVL4",
    noOversubscription: true,
    availabilityKnown: false,
  },
  {
    id: "BM.RTX6000PRO.8gpu",
    displayName: "BM.RTX6000PRO.8gpu",
    resourceType: "bare_metal",
    gpuVendor: "NVIDIA",
    gpuModel: "NVIDIA RTX 6000 Pro",
    gpuQuantity: 8,
    cpuVendor: "AMD",
    cpuFamily: "Turin",
    cpuTopology: "2 × 64-core AMD Turin",
    totalCpuCores: 128,
    memoryGB: 1536,
    northSouthBandwidth: "2 × BlueField 3220",
    eastWestBandwidth: "4 × BlueField 3140H",
    networkDeviceDetails:
      "2 × BlueField 3220 for north-south · 4 × BlueField 3140H for east-west",
    noOversubscription: true,
    availabilityKnown: false,
  },
  {
    id: "VM.H200.1gpu",
    displayName: "VM.H200.1gpu",
    resourceType: "virtual_machine",
    gpuVendor: "NVIDIA",
    gpuModel: "NVIDIA H200",
    gpuQuantity: 1,
    cpuVendor: "AMD",
    cpuFamily: "Turin",
    cpuTopology: "16-core AMD Turin",
    totalCpuCores: 16,
    memoryGB: 164,
    northSouthBandwidth: "3.125 GB/s",
    eastWestBandwidth: "100 Gbps",
    availabilityKnown: false,
  },
  {
    id: "VM.H200.2gpu",
    displayName: "VM.H200.2gpu",
    resourceType: "virtual_machine",
    gpuVendor: "NVIDIA",
    gpuModel: "NVIDIA H200",
    gpuQuantity: 2,
    cpuVendor: "AMD",
    cpuFamily: "Turin",
    cpuTopology: "32-core AMD Turin",
    totalCpuCores: 32,
    memoryGB: 328,
    northSouthBandwidth: "6.25 GB/s",
    eastWestBandwidth: "200 Gbps",
    availabilityKnown: false,
  },
  {
    id: "VM.H200.4gpu",
    displayName: "VM.H200.4gpu",
    resourceType: "virtual_machine",
    gpuVendor: "NVIDIA",
    gpuModel: "NVIDIA H200",
    gpuQuantity: 4,
    cpuVendor: "AMD",
    cpuFamily: "Turin",
    cpuTopology: "2 × 32-core AMD Turin",
    totalCpuCores: 64,
    memoryGB: 656,
    northSouthBandwidth: "12.5 GB/s",
    eastWestBandwidth: "400 Gbps",
    availabilityKnown: false,
  },
  {
    id: "VM.H200.8gpu",
    displayName: "VM.H200.8gpu",
    resourceType: "virtual_machine",
    gpuVendor: "NVIDIA",
    gpuModel: "NVIDIA H200",
    gpuQuantity: 8,
    cpuVendor: "AMD",
    cpuFamily: "Turin",
    cpuTopology: "2 × 64-core AMD Turin",
    totalCpuCores: 128,
    memoryGB: 1312,
    northSouthBandwidth: "25 GB/s",
    eastWestBandwidth: "800 Gbps",
    availabilityKnown: false,
  },
  {
    id: "VM.RTX6000PRO.1gpu",
    displayName: "VM.RTX6000PRO.1gpu",
    resourceType: "virtual_machine",
    gpuVendor: "NVIDIA",
    gpuModel: "NVIDIA RTX 6000 Pro",
    gpuQuantity: 1,
    cpuVendor: "AMD",
    cpuFamily: "Turin",
    cpuTopology: "16-core AMD Turin",
    totalCpuCores: 16,
    memoryGB: 164,
    northSouthBandwidth: "3.125 GB/s",
    eastWestBandwidth: "100 Gbps",
    availabilityKnown: false,
  },
  {
    id: "VM.RTX6000PRO.2gpu",
    displayName: "VM.RTX6000PRO.2gpu",
    resourceType: "virtual_machine",
    gpuVendor: "NVIDIA",
    gpuModel: "NVIDIA RTX 6000 Pro",
    gpuQuantity: 2,
    cpuVendor: "AMD",
    cpuFamily: "Turin",
    cpuTopology: "32-core AMD Turin",
    totalCpuCores: 32,
    memoryGB: 328,
    northSouthBandwidth: "6.25 GB/s",
    eastWestBandwidth: "200 Gbps",
    availabilityKnown: false,
  },
  {
    id: "VM.RTX6000PRO.4gpu",
    displayName: "VM.RTX6000PRO.4gpu",
    resourceType: "virtual_machine",
    gpuVendor: "NVIDIA",
    gpuModel: "NVIDIA RTX 6000 Pro",
    gpuQuantity: 4,
    cpuVendor: "AMD",
    cpuFamily: "Turin",
    cpuTopology: "2 × 32-core AMD Turin",
    totalCpuCores: 64,
    memoryGB: 656,
    northSouthBandwidth: "12.5 GB/s",
    eastWestBandwidth: "400 Gbps",
    availabilityKnown: false,
  },
  {
    id: "VM.RTX6000PRO.8gpu",
    displayName: "VM.RTX6000PRO.8gpu",
    resourceType: "virtual_machine",
    gpuVendor: "NVIDIA",
    gpuModel: "NVIDIA RTX 6000 Pro",
    gpuQuantity: 8,
    cpuVendor: "AMD",
    cpuFamily: "Turin",
    cpuTopology: "2 × 64-core AMD Turin",
    totalCpuCores: 128,
    memoryGB: 1312,
    northSouthBandwidth: "25 GB/s",
    eastWestBandwidth: "800 Gbps",
    availabilityKnown: false,
  },
];

const shapeById = new Map(COMPUTE_SHAPES.map((s) => [s.id, s]));

export function getComputeShape(id: string | undefined): ComputeShape | undefined {
  if (!id) {
    return undefined;
  }
  return shapeById.get(id);
}

export function formatGpuConfig(shape: ComputeShape): string {
  return `${shape.gpuQuantity} × ${shape.gpuModel}`;
}

export function formatCpuMemory(shape: ComputeShape): string {
  return `${shape.totalCpuCores} CPU cores · ${shape.memoryGB} GB`;
}

export function filterComputeShapesByVendorAndType(
  vendor: ComputeGpuVendor,
  resourceType: ComputeResourceType,
): ComputeShape[] {
  return COMPUTE_SHAPES.filter(
    (s) => s.gpuVendor === vendor && s.resourceType === resourceType,
  );
}

/** OCI-style one-line shape build for tables and summary. */
export function formatShapeBuildSummary(shape: ComputeShape): string {
  const host =
    shape.resourceType === "virtual_machine" ? "Virtual machine" : "Bare metal machine";
  return `${host}, ${shape.totalCpuCores} CPU cores, ${shape.memoryGB} GB memory, ${shape.northSouthBandwidth} network bandwidth`;
}