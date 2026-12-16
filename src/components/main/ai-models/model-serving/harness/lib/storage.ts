import { readJsonStorage, writeJsonStorage } from "@/components/main/infrastructure/gpu-instances/lib/storage";

export const HARNESS_DEPLOYMENTS_KEY = "agentic-harness:deployments";
export const HARNESS_STORAGE_EVENT = "agentic-harness-storage";

export const HARNESS_STORAGE_KEYS = {
  provisioningPrefix: "agentic-harness:provisioning:",
} as const;

export function readHarnessDeployments<T>(fallback: T): T {
  return readJsonStorage(HARNESS_DEPLOYMENTS_KEY, fallback);
}

export function writeHarnessDeployments<T>(value: T): void {
  writeJsonStorage(HARNESS_DEPLOYMENTS_KEY, value);
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(HARNESS_STORAGE_EVENT));
  }
}