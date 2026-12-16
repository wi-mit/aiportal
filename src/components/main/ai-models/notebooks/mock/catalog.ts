import { gibToMib } from "../lib/memory";
import {
  NOTEBOOK_CATALOG_GPU_OFFERING_NODES,
  NOTEBOOK_CATALOG_GPU_OFFERING_PRESETS,
} from "../lib/notebook-gpu-catalog";
import type {
  NotebookComputePlan,
  NotebookComputeType,
  NotebookEnvironmentTemplate,
  NotebookGpuNodeType,
  NotebookOffering,
  NotebookServiceSku,
  NotebookStorageOption,
} from "./types";

export const NOTEBOOK_ORG_ID = "org-gitex-001";

export const DEFAULT_NOTEBOOK_SERVICE_SKU_ID = "sku-jupyter-notebook";

export const NOTEBOOK_SERVICE_SKUS: NotebookServiceSku[] = [
  {
    id: DEFAULT_NOTEBOOK_SERVICE_SKU_ID,
    label: "Jupyter Notebook",
    serviceType: "Jupyter Notebook",
    organizationIds: [NOTEBOOK_ORG_ID],
  },
];

export const NOTEBOOK_GPU_NODE_TYPES: NotebookGpuNodeType[] = [
  {
    id: "NVIDIA-A10",
    label: "NVIDIA A10",
    supportedGpuCounts: [1, 2, 4],
    supportedVcpu: [4, 8, 16, 32],
    supportedMemoryMiB: [gibToMib(16), gibToMib(32), gibToMib(64)],
    supportedEnvironmentIds: ["python", "pytorch", "tensorflow", "cuda-dev"],
    supportedRegions: ["aiportal-dso-dubai"],
  },
  {
    id: "NVIDIA-L40S",
    label: "NVIDIA L40S",
    supportedGpuCounts: [1, 2],
    supportedVcpu: [8, 16],
    supportedMemoryMiB: [gibToMib(32), gibToMib(64)],
    supportedEnvironmentIds: ["pytorch", "tensorflow", "cuda-dev"],
    supportedRegions: ["aiportal-dso-dubai"],
  },
  {
    id: "CPU-SHARED",
    label: "CPU shared",
    supportedGpuCounts: [0],
    supportedVcpu: [2, 4, 8],
    supportedMemoryMiB: [gibToMib(8), gibToMib(16), gibToMib(32)],
    supportedEnvironmentIds: ["python", "pytorch", "tensorflow"],
    supportedRegions: ["aiportal-dso-dubai"],
  },
  ...NOTEBOOK_CATALOG_GPU_OFFERING_NODES,
];

export const NOTEBOOK_ENVIRONMENTS: NotebookEnvironmentTemplate[] = [
  {
    id: "minimal",
    name: "Minimal",
    subtitle: "JupyterLab base",
    description: "Lightweight JupyterLab image for quick experiments.",
    notebookImageId: "img-notebook-minimal",
    imageVersion: "1.0",
    pythonVersion: "3.12",
    jupyterLab: true,
    supportedRegions: ["aiportal-dso-dubai"],
    supportedComputePlanIds: ["cpu-starter", "cpu-standard", "cpu-performance"],
    supportedGpuNodeTypeIds: ["CPU-SHARED"],
  },
  {
    id: "data-science",
    name: "Data Science",
    subtitle: "Pandas, SciPy, sklearn",
    description: "Curated data science stack on JupyterLab.",
    notebookImageId: "img-notebook-datascience",
    imageVersion: "2026.1",
    pythonVersion: "3.11",
    jupyterLab: true,
    supportedRegions: ["aiportal-dso-dubai"],
    supportedComputePlanIds: ["cpu-standard", "cpu-performance", "preset-nvidia-h200-141"],
    supportedGpuNodeTypeIds: ["CPU-SHARED", "NVIDIA-A10"],
  },
  {
    id: "spark-rapids",
    name: "Spark RAPIDS",
    subtitle: "GPU-accelerated Spark",
    description: "Spark 3.x with RAPIDS acceleration for large-scale notebooks.",
    notebookImageId: "img-notebook-spark-rapids",
    imageVersion: "3.5",
    pythonVersion: "3.11",
    jupyterLab: true,
    supportedRegions: ["aiportal-dso-dubai"],
    supportedComputePlanIds: ["preset-nvidia-h200-141", "preset-nvidia-rtx-pro-6000-blackwell"],
    supportedGpuNodeTypeIds: ["nvidia-h200-141", "nvidia-rtx-pro-6000-blackwell"],
  },
  {
    id: "python",
    name: "Python",
    subtitle: "General Development",
    description:
      "Python and JupyterLab for coding, data analysis and experimentation.",
    notebookImageId: "img-notebook-python-312",
    imageVersion: "3.12",
    pythonVersion: "3.12",
    jupyterLab: true,
    supportedRegions: ["aiportal-dso-dubai"],
    supportedComputePlanIds: [
      "cpu-starter",
      "cpu-standard",
      "cpu-performance",
      "preset-nvidia-h200-141",
      "preset-nvidia-rtx-pro-6000-blackwell",
    ],
    supportedGpuNodeTypeIds: ["CPU-SHARED", "NVIDIA-A10", "nvidia-h200-141", "nvidia-rtx-pro-6000-blackwell"],
  },
  {
    id: "pytorch",
    name: "PyTorch",
    subtitle: "Deep Learning",
    description: "JupyterLab with a compatible PyTorch environment for AI development.",
    notebookImageId: "img-notebook-pytorch-251",
    imageVersion: "2.5",
    pythonVersion: "3.11",
    frameworkVersion: "PyTorch 2.5",
    cudaVersion: "12.4",
    jupyterLab: true,
    supportedRegions: ["aiportal-dso-dubai"],
    supportedComputePlanIds: [
      "cpu-standard",
      "gpu-l40s",
      "gpu-a100",
      "gpu-h100",
      "preset-nvidia-h200-141",
      "preset-nvidia-rtx-pro-6000-blackwell",
    ],
    supportedGpuNodeTypeIds: [
      "NVIDIA-A10",
      "NVIDIA-L40S",
      "nvidia-h200-141",
      "nvidia-rtx-pro-6000-blackwell",
    ],
  },
  {
    id: "tensorflow",
    name: "TensorFlow",
    subtitle: "Machine Learning",
    description: "JupyterLab with TensorFlow for supported machine learning workflows.",
    notebookImageId: "img-notebook-tensorflow-217",
    imageVersion: "2.17",
    pythonVersion: "3.11",
    frameworkVersion: "TensorFlow 2.17",
    jupyterLab: true,
    supportedRegions: ["aiportal-dso-dubai"],
    supportedComputePlanIds: [
      "cpu-standard",
      "gpu-l40s",
      "gpu-a100",
      "preset-nvidia-h200-141",
      "preset-nvidia-rtx-pro-6000-blackwell",
    ],
    supportedGpuNodeTypeIds: [
      "NVIDIA-A10",
      "NVIDIA-L40S",
      "nvidia-h200-141",
      "nvidia-rtx-pro-6000-blackwell",
    ],
  },
  {
    id: "cuda-dev",
    name: "CUDA Development",
    subtitle: "GPU Development",
    description:
      "JupyterLab with compatible NVIDIA development tools for GPU experiments.",
    notebookImageId: "img-notebook-cuda-124",
    imageVersion: "12.4",
    pythonVersion: "3.11",
    frameworkVersion: "CUDA Toolkit 12.4",
    cudaVersion: "12.4",
    jupyterLab: true,
    supportedRegions: ["aiportal-dso-dubai"],
    supportedComputePlanIds: [
      "gpu-l40s",
      "gpu-a100",
      "gpu-h100",
      "preset-nvidia-h200-141",
      "preset-nvidia-rtx-pro-6000-blackwell",
    ],
    supportedGpuNodeTypeIds: [
      "NVIDIA-A10",
      "NVIDIA-L40S",
      "nvidia-h200-141",
      "nvidia-rtx-pro-6000-blackwell",
      "nvidia-b300",
    ],
  },
];

export const NOTEBOOK_COMPUTE_PLANS: NotebookComputePlan[] = [
  ...NOTEBOOK_CATALOG_GPU_OFFERING_PRESETS,
  {
    id: "cpu-starter",
    name: "Starter",
    computeType: "cpu",
    gpuNodeTypeId: "CPU-SHARED",
    vcpu: 2,
    ramGb: 8,
    memoryMiB: gibToMib(8),
    supportedRegions: ["aiportal-dso-dubai"],
    supportedEnvironmentIds: ["python", "pytorch", "tensorflow"],
    hourlyComputeUsd: 0.08,
    summary: "Lightweight CPU for notebooks and analysis.",
  },
  {
    id: "cpu-standard",
    name: "Standard",
    computeType: "cpu",
    gpuNodeTypeId: "CPU-SHARED",
    vcpu: 4,
    ramGb: 16,
    memoryMiB: gibToMib(16),
    supportedRegions: ["aiportal-dso-dubai"],
    supportedEnvironmentIds: ["python", "pytorch", "tensorflow"],
    hourlyComputeUsd: 0.14,
    summary: "Balanced CPU for everyday development.",
  },
  {
    id: "cpu-performance",
    name: "Performance",
    computeType: "cpu",
    gpuNodeTypeId: "CPU-SHARED",
    vcpu: 8,
    ramGb: 32,
    memoryMiB: gibToMib(32),
    supportedRegions: ["aiportal-dso-dubai"],
    supportedEnvironmentIds: ["python"],
    hourlyComputeUsd: 0.26,
    summary: "Higher CPU capacity for heavier analysis.",
  },
  {
    id: "gpu-l40s",
    name: "NVIDIA L40S",
    computeType: "gpu",
    gpuNodeTypeId: "NVIDIA-L40S",
    gpuModel: "NVIDIA L40S",
    gpuQuantity: 1,
    vcpu: 8,
    ramGb: 32,
    memoryMiB: gibToMib(32),
    vramGb: 48,
    supportedRegions: ["aiportal-dso-dubai"],
    supportedEnvironmentIds: ["pytorch", "tensorflow", "cuda-dev"],
    hourlyComputeUsd: 1.95,
    summary: "Single GPU for development and training experiments.",
  },
  {
    id: "gpu-a100",
    name: "NVIDIA A100",
    computeType: "gpu",
    gpuNodeTypeId: "NVIDIA-A10",
    gpuModel: "NVIDIA A100",
    gpuQuantity: 1,
    vcpu: 16,
    ramGb: 64,
    memoryMiB: gibToMib(64),
    vramGb: 80,
    supportedRegions: ["aiportal-dso-dubai"],
    supportedEnvironmentIds: ["pytorch", "tensorflow", "cuda-dev"],
    hourlyComputeUsd: 3.6,
    summary: "High-memory GPU for demanding ML workloads.",
  },
  {
    id: "gpu-h100",
    name: "NVIDIA H100",
    computeType: "gpu",
    gpuNodeTypeId: "NVIDIA-L40S",
    gpuModel: "NVIDIA H100",
    gpuQuantity: 1,
    vcpu: 16,
    ramGb: 64,
    memoryMiB: gibToMib(64),
    vramGb: 80,
    supportedRegions: ["aiportal-dso-dubai"],
    supportedEnvironmentIds: ["pytorch", "cuda-dev"],
    hourlyComputeUsd: 5.2,
    summary: "Top-tier GPU for large-scale experiments.",
  },
];

export const NOTEBOOK_STORAGE_OPTIONS: NotebookStorageOption[] = [
  {
    sizeGb: 50,
    retentionPolicy: "persistent-on-stop",
    hourlyStorageUsd: 0.01,
    supportedRegions: ["aiportal-dso-dubai"],
  },
  {
    sizeGb: 100,
    retentionPolicy: "persistent-on-stop",
    hourlyStorageUsd: 0.018,
    supportedRegions: ["aiportal-dso-dubai"],
  },
  {
    sizeGb: 200,
    retentionPolicy: "persistent-on-stop",
    hourlyStorageUsd: 0.032,
    supportedRegions: ["aiportal-dso-dubai"],
  },
];

export const NOTEBOOK_OFFERINGS: NotebookOffering[] = NOTEBOOK_ENVIRONMENTS.map((env) => ({
  id: `offering-${env.id}`,
  environmentId: env.id,
  enabled: true,
  organizationIds: [NOTEBOOK_ORG_ID],
}));

export function getNotebookServiceSku(id: string) {
  return NOTEBOOK_SERVICE_SKUS.find((item) => item.id === id);
}

export function getGpuNodeType(id: string) {
  return NOTEBOOK_GPU_NODE_TYPES.find((item) => item.id === id);
}

export function getNotebookEnvironment(id: string) {
  return NOTEBOOK_ENVIRONMENTS.find((item) => item.id === id);
}

export function getNotebookComputePlan(id: string) {
  return NOTEBOOK_COMPUTE_PLANS.find((item) => item.id === id);
}

export function getStorageOption(sizeGb: number) {
  return NOTEBOOK_STORAGE_OPTIONS.find((item) => item.sizeGb === sizeGb);
}

export function listPresetPlans(regionId: string, environmentId: string) {
  return NOTEBOOK_COMPUTE_PLANS.filter(
    (plan) =>
      plan.isPreset &&
      plan.supportedRegions.includes(regionId) &&
      plan.supportedEnvironmentIds.includes(environmentId),
  );
}

export function listPlansForSelection(
  regionId: string,
  environmentId: string,
  computeType?: NotebookComputeType,
) {
  return NOTEBOOK_COMPUTE_PLANS.filter((plan) => {
    if (computeType && plan.computeType !== computeType) {
      return false;
    }
    if (!plan.supportedRegions.includes(regionId)) {
      return false;
    }
    if (!plan.supportedEnvironmentIds.includes(environmentId)) {
      return false;
    }
    return true;
  });
}

export function filterNotebookEnvironments(
  environments: NotebookEnvironmentTemplate[],
  query: string,
) {
  const q = query.trim().toLowerCase();
  if (!q) {
    return environments;
  }
  return environments.filter((env) => {
    const haystack = [
      env.id,
      env.name,
      env.subtitle,
      env.description,
      env.pythonVersion,
      env.frameworkVersion,
      env.cudaVersion,
      env.imageVersion,
      env.notebookImageId,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return haystack.includes(q);
  });
}

export function listEnvironmentsForProject(regionId: string) {
  return NOTEBOOK_ENVIRONMENTS.filter((env) => env.supportedRegions.includes(regionId));
}

export function isEnvironmentAvailableInRegion(environmentId: string, regionId: string) {
  const env = getNotebookEnvironment(environmentId);
  return Boolean(env?.supportedRegions.includes(regionId));
}

export function applyPlanToCustomFields(plan: NotebookComputePlan) {
  return {
    computePlanId: plan.id,
    gpuNodeTypeId: plan.gpuNodeTypeId,
    gpuCount: plan.gpuQuantity ?? (plan.computeType === "gpu" ? 1 : 0),
    vcpuCount: plan.vcpu,
    memoryMiB: plan.memoryMiB,
    computeType: plan.computeType,
  };
}