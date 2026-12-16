import { SEED_PROJECTS } from "@/components/main/ai-models/projects/mock/seed";
import {
  compartmentDisplayLabel,
  DEMO_COMPARTMENT_ID,
  normalizeCompartmentId,
} from "@/lib/demo-tenancy";

export interface CompartmentOption {
  id: string;
  label: string;
  parentHint?: string;
}

export function listComputeCompartments(): CompartmentOption[] {
  return SEED_PROJECTS.map((p) => ({
    id: p.id,
    label: p.displayName ?? p.name ?? p.id,
    parentHint: p.workspaceName ? `${p.workspaceName} (root)` : undefined,
  }));
}

export function getCompartmentLabel(id: string): string {
  const normalized = normalizeCompartmentId(id);
  const row = SEED_PROJECTS.find((p) => p.id === normalized);
  if (!row) {
    return compartmentDisplayLabel(id);
  }
  return row.displayName ?? row.name ?? compartmentDisplayLabel(id);
}

export { DEMO_COMPARTMENT_ID, normalizeCompartmentId };