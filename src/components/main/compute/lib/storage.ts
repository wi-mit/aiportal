import {
  readJsonStorage,
  writeJsonStorage,
} from "@/components/main/infrastructure/gpu-instances/lib/storage";

export { readJsonStorage, writeJsonStorage };

export const COMPUTE_STORAGE_KEYS = {
  instances: "compute:instances",
  configurations: "compute:configurations",
  draft: "compute:create-draft",
  provisioningPrefix: "compute:provisioning:",
} as const;