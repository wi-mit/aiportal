import { z } from "zod";
import { DEFAULT_NOTEBOOK_SERVICE_SKU_ID } from "../mock/catalog";
import { DEFAULT_NOTEBOOK_GPU_OFFERING_ID } from "./notebook-gpu-catalog";
import { SEED_PROJECTS } from "../../projects/mock/seed";
import { DEMO_COMPARTMENT_ID } from "@/lib/demo-tenancy";
import { gibToMib } from "./memory";

const technicalNameRegex = /^[a-z0-9]([a-z0-9-]{1,48}[a-z0-9])?$/;

export const notebookEnvVarSchema = z.object({
  name: z.string(),
  value: z.string(),
});

export const notebookFormSchema = z.object({
  technicalName: z
    .string()
    .trim()
    .min(3, "Notebook name is required")
    .max(50)
    .regex(technicalNameRegex, "Use lowercase letters, numbers and hyphens only"),
  description: z.string().trim().max(240).optional().or(z.literal("")),
  projectId: z.string().min(1, "Workspace is required"),
  serviceSkuId: z.string().min(1),
  environmentId: z.string().min(1, "Environment is required"),
  computeMode: z.enum(["preset", "custom"]),
  computePlanId: z.string().optional().or(z.literal("")),
  /** GPU Instances catalog offering id when computeMode is preset */
  gpuOfferingId: z.string().optional().or(z.literal("")),
  gpuNodeTypeId: z.string().min(1),
  gpuCount: z.number().int().min(0).max(16),
  vcpuCount: z.number().int().positive(),
  memoryMiB: z.number().int().positive(),
  environmentVariables: z.array(notebookEnvVarSchema),
  storageCustomizeEnabled: z.boolean(),
  storageMode: z.enum(["platform-default", "custom"]),
  workspaceStorageGb: z.number().int().positive(),
  termsAccepted: z.boolean().optional(),
  /** Derived from project workspace — not user-selected in wizard */
  regionId: z.string().min(1),
  /** Legacy / display compatibility */
  displayName: z.string().trim().max(80).optional().or(z.literal("")),
  computeType: z.enum(["cpu", "gpu"]),
  /** Preserved on existing records — not primary wizard UI */
  autoStopEnabled: z.boolean(),
  idleTimeoutMinutes: z.number().int().nonnegative(),
  fqdn: z.string().max(253).optional().or(z.literal("")),
  servicePort: z.number().int().min(1).max(65535).optional(),
  securityGroupId: z.string().optional().or(z.literal("")),
  fileShareId: z.string().optional().or(z.literal("")),
  sshKeyIds: z.array(z.string()).optional(),
  accessPrincipals: z
    .array(
      z.object({
        kind: z.enum(["user", "group", "role", "attribute"]),
        id: z.string(),
        label: z.string(),
      }),
    )
    .optional(),
  tags: z.array(z.string()).optional(),
});

export type NotebookFormValues = z.infer<typeof notebookFormSchema>;

export type NotebookWizardStepId =
  | "basic"
  | "environment"
  | "compute"
  | "storage"
  | "review";

export const NOTEBOOK_WIZARD_STEPS: NotebookWizardStepId[] = [
  "basic",
  "environment",
  "compute",
  "storage",
  "review",
];

export const notebookStepFieldMap: Record<NotebookWizardStepId, (keyof NotebookFormValues)[]> =
  {
    basic: ["technicalName", "description", "projectId", "serviceSkuId", "regionId"],
    environment: ["environmentId", "environmentVariables"],
    compute: [
      "computeMode",
      "computePlanId",
      "gpuOfferingId",
      "gpuNodeTypeId",
      "gpuCount",
      "vcpuCount",
      "memoryMiB",
      "computeType",
    ],
    storage: [
      "storageCustomizeEnabled",
      "storageMode",
      "workspaceStorageGb",
      "autoStopEnabled",
      "idleTimeoutMinutes",
      "fileShareId",
      "sshKeyIds",
      "fqdn",
      "servicePort",
      "securityGroupId",
      "accessPrincipals",
      "tags",
    ],
    review: ["termsAccepted"],
  };

const defaultProjectId = SEED_PROJECTS[0]?.id ?? DEMO_COMPARTMENT_ID;

export const defaultNotebookFormValues: NotebookFormValues = {
  technicalName: "",
  description: "",
  projectId: defaultProjectId,
  serviceSkuId: DEFAULT_NOTEBOOK_SERVICE_SKU_ID,
  environmentId: "python",
  computeMode: "preset",
  computePlanId: `preset-${DEFAULT_NOTEBOOK_GPU_OFFERING_ID}`,
  gpuOfferingId: DEFAULT_NOTEBOOK_GPU_OFFERING_ID,
  gpuNodeTypeId: DEFAULT_NOTEBOOK_GPU_OFFERING_ID,
  gpuCount: 1,
  vcpuCount: 48,
  memoryMiB: gibToMib(192),
  environmentVariables: [],
  storageCustomizeEnabled: false,
  storageMode: "platform-default",
  workspaceStorageGb: 50,
  termsAccepted: false,
  regionId: "aiportal-dso-dubai",
  displayName: "",
  computeType: "gpu",
  autoStopEnabled: false,
  idleTimeoutMinutes: 60,
  fqdn: "",
  servicePort: 443,
  securityGroupId: "",
  fileShareId: "",
  sshKeyIds: [],
  accessPrincipals: [],
  tags: [],
};

export function migrateWizardStepId(step: string): NotebookWizardStepId {
  if (step === "environmentCompute") {
    return "environment";
  }
  if (step === "storageAccess") {
    return "storage";
  }
  if (NOTEBOOK_WIZARD_STEPS.includes(step as NotebookWizardStepId)) {
    return step as NotebookWizardStepId;
  }
  return "basic";
}

export function migrateNotebookFormValues(raw: unknown): NotebookFormValues {
  const base = { ...defaultNotebookFormValues };
  if (!raw || typeof raw !== "object") {
    return base;
  }
  const v = raw as Record<string, unknown>;
  const merged = {
    ...base,
    ...v,
  } as NotebookFormValues;

  if (!merged.projectId) {
    merged.projectId = defaultProjectId;
  }
  if (!merged.serviceSkuId) {
    merged.serviceSkuId = DEFAULT_NOTEBOOK_SERVICE_SKU_ID;
  }
  if (!merged.computeMode) {
    merged.computeMode = merged.computePlanId?.startsWith("preset-") ? "preset" : "custom";
  }
  if (merged.computePlanId === "preset-ai-development") {
    merged.computePlanId = `preset-${DEFAULT_NOTEBOOK_GPU_OFFERING_ID}`;
    merged.gpuOfferingId = DEFAULT_NOTEBOOK_GPU_OFFERING_ID;
    merged.gpuNodeTypeId = DEFAULT_NOTEBOOK_GPU_OFFERING_ID;
    merged.vcpuCount = 48;
    merged.memoryMiB = gibToMib(192);
  }
  if (!merged.gpuNodeTypeId) {
    merged.gpuNodeTypeId = DEFAULT_NOTEBOOK_GPU_OFFERING_ID;
  }
  if (merged.gpuCount == null) {
    merged.gpuCount = merged.computeType === "gpu" ? 1 : 0;
  }
  if (!merged.vcpuCount) {
    merged.vcpuCount = 4;
  }
  if (!merged.memoryMiB) {
    merged.memoryMiB = gibToMib(16);
  }
  if (!Array.isArray(merged.environmentVariables)) {
    merged.environmentVariables = [];
  }
  if (merged.storageCustomizeEnabled == null) {
    merged.storageCustomizeEnabled = merged.storageMode !== "platform-default";
  }
  if (!merged.storageMode) {
    merged.storageMode = merged.workspaceStorageGb === 50 ? "platform-default" : "custom";
  }
  return merged;
}