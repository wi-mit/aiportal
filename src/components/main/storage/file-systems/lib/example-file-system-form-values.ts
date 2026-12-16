import { SNAPSHOT_POLICIES } from "../catalog/snapshot-policies";
import { DEMO_COMPARTMENT_ID, DEMO_VCN_ID } from "@/lib/demo-tenancy";
import {
  buildDefaultFileSystemFormValues,
  suggestExportPathFromName,
  type FileSystemCreateFormValues,
} from "./schema";

/** Example defaults for the create wizard (fully editable). */
export function buildExampleFileSystemFormValues(
  compartmentId: string = DEMO_COMPARTMENT_ID,
): FileSystemCreateFormValues {
  const name = "gitex-fs-01";
  const snapshotPolicyId = SNAPSHOT_POLICIES[0]?.id ?? "";

  return {
    ...buildDefaultFileSystemFormValues(compartmentId),
    name,
    snapshotPolicyEnabled: Boolean(snapshotPolicyId),
    snapshotPolicyId,
    resourceLock: "delete",
    tags: [
      { key: "project", value: "gitex" },
      { key: "workload", value: "ai-training" },
    ],
    exportPath: suggestExportPathFromName(name),
    secureExportOptions: true,
    useLdapForGroupList: false,
    mountTargetMode: "new",
    existingMountTargetId: "",
    newMountTargetName: "gitex-mt-01",
    mountTargetCompartmentId: compartmentId,
    vcnCompartmentId: compartmentId,
    vcnId: DEMO_VCN_ID,
    subnetCompartmentId: compartmentId,
    subnetId: "prod-private-a",
    useNsg: true,
    nsgIds: ["default-private"],
    privateIpv4Manual: "",
    hostname: "gitex-nfs",
    mountTargetTags: [{ key: "environment", value: "production" }],
    mountTargetResourceLock: "none",
    termsAccepted: false,
  };
}