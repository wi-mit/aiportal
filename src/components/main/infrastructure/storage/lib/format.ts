import { getRegionLabel } from "@/components/main/infrastructure/gpu-instances/lib/compatibility";

export { getRegionLabel };

export function formatStorageRegion(regionId: string): string {
  return getRegionLabel(regionId);
}