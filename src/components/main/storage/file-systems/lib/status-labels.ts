import type { FileSystemLifecycleStatus } from "../mock/types";

/** Maps lifecycle status to `fileSystems.listing` translation key suffix. */
export function fileSystemStatusTranslationKey(
  status: FileSystemLifecycleStatus | string,
): string {
  const map: Record<string, string> = {
    ACTIVE: "statusActive",
    PROVISIONING: "statusProvisioning",
    REGISTERED: "statusRegistered",
    UPDATING: "statusUpdating",
    DELETING: "statusDeleting",
    FAILED: "statusFailed",
  };
  return map[status] ?? "statusRegistered";
}