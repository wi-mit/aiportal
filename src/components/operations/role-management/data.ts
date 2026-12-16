export const ROLE_GROUP_IDS = [
  "organization",
  "project",
  "infrastructure",
  "namespace",
  "platform",
  "dataAi",
  "paas",
] as const;

export type RoleGroupId = (typeof ROLE_GROUP_IDS)[number];

// Role keys map to `roleManagement.roles.<key>` in en.json.
export const ROLE_GROUPS: { id: RoleGroupId; roles: string[] }[] = [
  { id: "organization", roles: ["orgAdmin", "orgReadOnly"] },
  { id: "project", roles: ["projectAdmin", "projectReadOnly", "auditorAdmin"] },
  {
    id: "infrastructure",
    roles: ["infraAdmin", "infraReadOnly", "clusterAdmin", "clusterTemplateUser"],
  },
  {
    id: "namespace",
    roles: ["namespaceAdmin", "namespaceReadOnly", "workspaceAdmin", "workspaceReadOnly"],
  },
  {
    id: "platform",
    roles: ["environmentAdmin", "environmentTemplateUser", "finopsAdmin"],
  },
  {
    id: "dataAi",
    roles: [
      "developer",
      "dataEngineer",
      "dataScientist",
      "mlOpsEngineer",
      "genAiDeveloper",
      "researcher",
    ],
  },
  { id: "paas", roles: ["tenantAdmin", "paasProjectAdmin"] },
];

export const ALL_ROLE_KEYS = ROLE_GROUPS.flatMap((group) => group.roles);

export type RoleSelection = Record<string, boolean>;

export function createSelection(visible: boolean): RoleSelection {
  return Object.fromEntries(ALL_ROLE_KEYS.map((key) => [key, visible]));
}
