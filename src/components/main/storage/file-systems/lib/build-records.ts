import { MOCK_ORGANIZATION } from "@/components/main/infrastructure/gpu-instances/mock/catalog";
import { AIPORTAL_PLATFORM_ENCRYPTION_LABEL } from "./migrate-file-system-persistence";
import type {
  FileSystemCreateFormValues,
} from "./schema";
import type {
  FileSystemActivityEvent,
  FileSystemExportRecord,
  FileSystemProvisioningState,
  FileSystemRecord,
  MountTargetRecord,
} from "../mock/types";
import type { ProvisioningDemoPace } from "@/lib/provisioning-demo-timing";
import { initialFileSystemProvisioningState } from "./normalize-provisioning";

function nowIso() {
  return new Date().toISOString();
}

export function initialFileSystemProvisioning(
  pace: ProvisioningDemoPace = "standard",
): FileSystemProvisioningState {
  return initialFileSystemProvisioningState(pace);
}

export function buildMountTargetFromForm(
  id: string,
  form: FileSystemCreateFormValues,
  regionId: string,
): MountTargetRecord {
  const ts = nowIso();
  return {
    id,
    name: form.newMountTargetName?.trim() || `mt-${id.slice(-6)}`,
    organizationId: MOCK_ORGANIZATION.id,
    compartmentId: form.mountTargetCompartmentId || form.compartmentId,
    regionId,
    vcnId: form.vcnId ?? "",
    subnetId: form.subnetId ?? "",
    nsgIds: form.useNsg ? form.nsgIds : [],
    useNsg: form.useNsg,
    privateIpv4: form.privateIpv4Manual?.trim() || undefined,
    hostname: form.hostname?.trim() || undefined,
    fqdn: form.hostname?.trim()
      ? `${form.hostname.trim()}.internal.hyperai`
      : undefined,
    tags: form.mountTargetTags.map((t) => ({ ...t })),
    resourceLock: form.mountTargetResourceLock,
    lifecycleStatus: "PROVISIONING",
    createdAt: ts,
  };
}

export function buildFileSystemBundle(
  fileSystemId: string,
  exportId: string,
  mountTargetId: string,
  form: FileSystemCreateFormValues,
  regionId: string,
  pace: ProvisioningDemoPace = "standard",
): {
  fileSystem: FileSystemRecord;
  export: FileSystemExportRecord;
  mountTarget?: MountTargetRecord;
} {
  const ts = nowIso();
  const created: FileSystemActivityEvent = {
    id: `evt-${fileSystemId}-create`,
    timestamp: ts,
    summary: "File system create requested",
    detail: "Mock provisioning started; no NFS infrastructure was provisioned.",
  };

  const fileSystem: FileSystemRecord = {
    id: fileSystemId,
    name: form.name,
    organizationId: MOCK_ORGANIZATION.id,
    compartmentId: form.compartmentId,
    sourceProvider: "aiportal",
    regionId,
    lifecycleStatus: "PROVISIONING",
    encryptionPolicyLabel: AIPORTAL_PLATFORM_ENCRYPTION_LABEL,
    snapshotPolicyEnabled: form.snapshotPolicyEnabled,
    snapshotPolicyId: form.snapshotPolicyEnabled ? form.snapshotPolicyId : undefined,
    resourceLock: form.resourceLock,
    tags: form.tags.map((t) => ({ ...t })),
    exportIds: [exportId],
    primaryMountTargetId: mountTargetId,
    connectionType: "direct",
    provisioning: initialFileSystemProvisioning(pace),
    activity: [created],
    createdAt: ts,
    updatedAt: ts,
  };

  const exportRecord: FileSystemExportRecord = {
    id: exportId,
    fileSystemId,
    mountTargetId,
    exportPath: form.exportPath,
    secureExportOptions: form.secureExportOptions,
    useLdapForGroupList: form.useLdapForGroupList,
    status: "PROVISIONING",
  };

  let mountTarget: MountTargetRecord | undefined;
  if (form.mountTargetMode === "new") {
    mountTarget = buildMountTargetFromForm(mountTargetId, form, regionId);
    fileSystem.nfsEndpoint = mountTarget.privateIpv4;
  }

  return { fileSystem, export: exportRecord, mountTarget };
}