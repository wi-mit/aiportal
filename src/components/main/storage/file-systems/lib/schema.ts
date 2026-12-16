import { DEMO_VCN_ID } from "@/lib/demo-tenancy";
import { z } from "zod";

export const FILE_SYSTEM_WIZARD_STEPS = [
  "information",
  "export",
  "mount_target",
  "review",
] as const;

export type FileSystemWizardStepId = (typeof FILE_SYSTEM_WIZARD_STEPS)[number];

const tagSchema = z.object({
  namespace: z.string().optional(),
  key: z.string().min(1),
  value: z.string(),
});

export const fileSystemCreateFormSchema = z.object({
  name: z
    .string()
    .min(1)
    .max(64)
    .regex(/^[a-zA-Z][a-zA-Z0-9._-]*$/),
  compartmentId: z.string().min(1),
  snapshotPolicyEnabled: z.boolean(),
  snapshotPolicyId: z.string().optional(),
  resourceLock: z.enum(["none", "delete", "full"]),
  tags: z.array(tagSchema),
  exportPath: z.string().min(1),
  secureExportOptions: z.boolean(),
  useLdapForGroupList: z.boolean(),
  mountTargetMode: z.enum(["existing", "new"]),
  existingMountTargetId: z.string().optional(),
  newMountTargetName: z.string().optional(),
  mountTargetCompartmentId: z.string().optional(),
  vcnCompartmentId: z.string().optional(),
  vcnId: z.string().optional(),
  subnetCompartmentId: z.string().optional(),
  subnetId: z.string().optional(),
  useNsg: z.boolean(),
  nsgIds: z.array(z.string()),
  privateIpv4Manual: z.string().optional(),
  hostname: z.string().optional(),
  mountTargetTags: z.array(tagSchema),
  mountTargetResourceLock: z.enum(["none", "delete", "full"]),
  termsAccepted: z.boolean(),
});

export type FileSystemCreateFormValues = z.infer<typeof fileSystemCreateFormSchema>;

export function buildDefaultFileSystemFormValues(
  compartmentId: string,
): FileSystemCreateFormValues {
  return {
    name: "",
    compartmentId,
    snapshotPolicyEnabled: false,
    snapshotPolicyId: "",
    resourceLock: "none",
    tags: [],
    exportPath: "/",
    secureExportOptions: true,
    useLdapForGroupList: false,
    mountTargetMode: "existing",
    existingMountTargetId: "",
    newMountTargetName: "",
    mountTargetCompartmentId: compartmentId,
    vcnCompartmentId: compartmentId,
    vcnId: DEMO_VCN_ID,
    subnetCompartmentId: compartmentId,
    subnetId: "prod-private-a",
    useNsg: false,
    nsgIds: [],
    privateIpv4Manual: "",
    hostname: "",
    mountTargetTags: [],
    mountTargetResourceLock: "none",
    termsAccepted: false,
  };
}

export function suggestExportPathFromName(name: string) {
  const slug = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  return slug ? `/${slug}` : "/";
}