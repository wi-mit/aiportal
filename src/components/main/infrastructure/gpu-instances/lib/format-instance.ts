import { MOCK_PROJECTS } from "../mock/catalog";
import { compartmentDisplayLabel, normalizeCompartmentId } from "@/lib/demo-tenancy";
import type { GpuInstanceRecord } from "../mock/types";
import { getOffering, getRegionLabel } from "./compatibility";

export function formatGpuConfig(record: GpuInstanceRecord) {
  const offering = getOffering(record.form.gpuOfferingId);
  if (!offering) {
    return "—";
  }
  return `${record.form.gpuQuantity} × ${offering.model}`;
}

export function formatVcpuRam(record: GpuInstanceRecord) {
  const offering = getOffering(record.form.gpuOfferingId);
  const profile = offering?.supportedComputeProfiles.find(
    (p) => p.id === record.form.computeProfileId,
  );
  if (!profile) {
    return { vcpu: "—", ram: "—" };
  }
  return { vcpu: String(profile.vcpu), ram: `${profile.ramGb} GB` };
}

export function formatProjectName(projectId: string) {
  const normalized = normalizeCompartmentId(projectId);
  return (
    MOCK_PROJECTS.find((p) => p.id === normalized)?.name ??
    compartmentDisplayLabel(projectId)
  );
}

export function formatRegion(record: GpuInstanceRecord) {
  return getRegionLabel(record.form.regionId);
}
