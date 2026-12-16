export const FILE_SYSTEM_DETAILS_TABS = [
  "overview",
  "exports",
  "mountTargets",
  "access",
  "activity",
] as const;

export type FileSystemDetailsTab = (typeof FILE_SYSTEM_DETAILS_TABS)[number];