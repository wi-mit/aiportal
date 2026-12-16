import type { ComputeGpuVendor } from "./compute-shapes";

export type ShapeBrowseVendorId = "amd" | "nvidia";

export interface ShapeBrowseVendor {
  id: ShapeBrowseVendorId;
  labelKey: "amd" | "nvidia";
  logoSrc: string;
  /** When false, VM/BM toggles show empty state only. */
  hasShapes: boolean;
  gpuVendor?: ComputeGpuVendor;
}

export const SHAPE_BROWSE_VENDORS: ShapeBrowseVendor[] = [
  {
    id: "amd",
    labelKey: "amd",
    logoSrc: "/images/compute/vendors/amd.png",
    hasShapes: false,
  },
  {
    id: "nvidia",
    labelKey: "nvidia",
    logoSrc: "/images/compute/vendors/nvidia.png",
    hasShapes: true,
    gpuVendor: "NVIDIA",
  },
];

export function shapeBrowseVendorFromShape(gpuVendor: ComputeGpuVendor | undefined): ShapeBrowseVendorId {
  if (gpuVendor === "NVIDIA") {
    return "nvidia";
  }
  return "nvidia";
}