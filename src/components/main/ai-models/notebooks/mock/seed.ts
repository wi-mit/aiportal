import type { NotebookRecord } from "./types";

/** Default descriptions for seeded demo notebooks (also backfilled on migrate). */
export const NOTEBOOK_SEED_DESCRIPTIONS: Record<string, string> = {
  "nb-vision-lab":
    "GPU-backed JupyterLab for computer vision and multimodal research—train and evaluate classification, detection, and segmentation models on NVIDIA L40S with 100 GB of persistent workspace storage in DeFiTech DSO Dubai.",
  "nb-nlp-scratch":
    "Interactive Jupyter workspace for Arabic and English NLP—prototype tokenization, embeddings, fine-tuning, and benchmarking pipelines on managed CPU compute, with auto-stop to limit cost while notebooks are idle.",
};

/** Raw seed rows — normalized on load via `normalizeNotebookRecords`. */
export const SEED_NOTEBOOKS_RAW = [
  {
    id: "nb-vision-lab",
    technicalName: "vision-lab",
    displayName: "Vision Research Workspace",
    description: NOTEBOOK_SEED_DESCRIPTIONS["nb-vision-lab"],
    organizationId: "org-gitex-001",
    regionId: "aiportal-dso-dubai",
    environmentId: "pytorch",
    computeType: "gpu",
    computePlanId: "gpu-l40s",
    workspaceStorageGb: 100,
    storagePolicy: "persistent-on-stop",
    autoStopEnabled: true,
    idleTimeoutMinutes: 60,
    status: "running",
    workspaceReadiness: "ready",
    provisioning: {
      stageIndex: 5,
      failed: false,
      completedAt: "2026-11-12T08:00:00.000Z",
    },
    createdAt: "2026-11-12T08:00:00.000Z",
    updatedAt: "2026-11-18T10:30:00.000Z",
    activity: [
      {
        id: "act-seed-1",
        title: "Notebook marked ready",
        description: "JupyterLab workspace is available for preview.",
        timestamp: "2026-11-12T08:12:00.000Z",
        status: "success",
      },
    ],
    form: {
      technicalName: "vision-lab",
      displayName: "Vision Research Workspace",
      description: NOTEBOOK_SEED_DESCRIPTIONS["nb-vision-lab"],
      regionId: "aiportal-dso-dubai",
      environmentId: "pytorch",
      computeType: "gpu",
      computePlanId: "gpu-l40s",
      workspaceStorageGb: 100,
      autoStopEnabled: true,
      idleTimeoutMinutes: 60,
    },
  },
  {
    id: "nb-nlp-scratch",
    technicalName: "nlp-scratch",
    displayName: "NLP Experiments",
    description: NOTEBOOK_SEED_DESCRIPTIONS["nb-nlp-scratch"],
    organizationId: "org-gitex-001",
    regionId: "aiportal-dso-dubai",
    environmentId: "python",
    computeType: "cpu",
    computePlanId: "cpu-standard",
    workspaceStorageGb: 50,
    storagePolicy: "persistent-on-stop",
    autoStopEnabled: true,
    idleTimeoutMinutes: 120,
    status: "stopped",
    workspaceReadiness: "unavailable",
    createdAt: "2026-11-04T09:15:00.000Z",
    updatedAt: "2026-11-10T16:00:00.000Z",
    activity: [
      {
        id: "act-seed-2",
        title: "Notebook stopped",
        description: "Compute released. Workspace files follow the storage policy.",
        timestamp: "2026-11-10T16:00:00.000Z",
        status: "info",
      },
    ],
    form: {
      technicalName: "nlp-scratch",
      displayName: "NLP Experiments",
      description: NOTEBOOK_SEED_DESCRIPTIONS["nb-nlp-scratch"],
      regionId: "aiportal-dso-dubai",
      environmentId: "python",
      computeType: "cpu",
      computePlanId: "cpu-standard",
      workspaceStorageGb: 50,
      autoStopEnabled: true,
      idleTimeoutMinutes: 120,
    },
  },
];