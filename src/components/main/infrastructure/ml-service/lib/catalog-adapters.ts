import {
  filterNotebookEnvironments,
  getNotebookEnvironment,
  NOTEBOOK_ENVIRONMENTS,
} from "@/components/main/ai-models/notebooks/mock/catalog";
import type { NotebookEnvironmentTemplate } from "@/components/main/ai-models/notebooks/mock/types";
import {
  COMPUTE_SHAPES,
  getComputeShape,
  type ComputeShape,
} from "@/components/main/compute/catalog/compute-shapes";
import { listComputeCompartments } from "@/components/main/compute/lib/compartments";
import { SEED_FILE_SYSTEMS } from "@/components/main/storage/file-systems/mock/seed";
import { DEMO_COMPARTMENT_ID, DEMO_REGION_ID, normalizeCompartmentId } from "@/lib/demo-tenancy";

export { listComputeCompartments, getComputeShape, getNotebookEnvironment };

/** ML training environments — sourced from notebook catalog (read-only). */
export function listMlTrainingEnvironments(
  regionId: string = DEMO_REGION_ID,
): NotebookEnvironmentTemplate[] {
  return NOTEBOOK_ENVIRONMENTS.filter((env) =>
    env.supportedRegions.includes(regionId),
  );
}

export { filterNotebookEnvironments };

const ML_FEATURED_ENVIRONMENT_IDS = ["pytorch", "tensorflow", "python", "cuda-dev"] as const;

export function listMlFeaturedEnvironmentIds(): string[] {
  const available = new Set(listMlTrainingEnvironments().map((e) => e.id));
  return ML_FEATURED_ENVIRONMENT_IDS.filter((id) => available.has(id));
}

export function environmentSupportsGpu(env: NotebookEnvironmentTemplate): boolean {
  return env.supportedGpuNodeTypeIds.some((id) => id !== "CPU-SHARED");
}

export function listMlComputeShapes(options: {
  computeType: "cpu" | "gpu";
  environmentId?: string;
}): ComputeShape[] {
  if (options.computeType === "cpu") {
    return [];
  }
  const env = options.environmentId
    ? getNotebookEnvironment(options.environmentId)
    : undefined;
  if (env && !environmentSupportsGpu(env)) {
    return [];
  }
  return COMPUTE_SHAPES.filter((shape) => shape.gpuQuantity >= 1);
}

export function listMlFileSystemsForCompartment(compartmentId: string) {
  const normalized = normalizeCompartmentId(compartmentId);
  return SEED_FILE_SYSTEMS.filter(
    (fs) =>
      !fs.compartmentId ||
      fs.compartmentId === compartmentId ||
      fs.compartmentId === normalized ||
      compartmentId === DEMO_COMPARTMENT_ID,
  );
}

export function getMlEnvironmentFrameworkLabel(env: NotebookEnvironmentTemplate): string {
  if (env.frameworkVersion) {
    return env.frameworkVersion;
  }
  if (env.id === "python") {
    return "Python";
  }
  if (env.id === "tensorflow") {
    return "TensorFlow";
  }
  if (env.id === "pytorch") {
    return "PyTorch";
  }
  if (env.id === "cuda-dev") {
    return "CUDA";
  }
  return env.name;
}