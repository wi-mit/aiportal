export const CONFIG_KINDS = ["add", "delete"] as const;

export type ConfigKind = (typeof CONFIG_KINDS)[number];

export type OverrideRow = {
  id: string;
  key: string;
  value: string;
};

export type FileOverride = {
  id: string;
  name: string;
};

export type TenantConfig = {
  template: string | null;
  envOverrides: OverrideRow[];
  variableOverrides: OverrideRow[];
  fileOverrides: FileOverride[];
};

// Placeholder template list for the UI. Replace with real templates when the API exists.
export const TENANT_TEMPLATES: { name: string; version: string }[] = [
  { name: "Default Tenant Template", version: "1.0.0" },
  { name: "GPU Tenant Template", version: "2.1.0" },
  { name: "Air-Gapped Tenant Template", version: "1.4.2" },
];

export function createEmptyConfig(): TenantConfig {
  return {
    template: null,
    envOverrides: [],
    variableOverrides: [],
    fileOverrides: [],
  };
}

export function cloneConfig(config: TenantConfig): TenantConfig {
  return {
    template: config.template,
    envOverrides: config.envOverrides.map((row) => ({ ...row })),
    variableOverrides: config.variableOverrides.map((row) => ({ ...row })),
    fileOverrides: config.fileOverrides.map((file) => ({ ...file })),
  };
}

export function getTemplateVersion(name: string | null) {
  if (!name) return null;
  return TENANT_TEMPLATES.find((template) => template.name === name)?.version ?? null;
}

export function countOverrides(config: TenantConfig) {
  return (
    config.envOverrides.length +
    config.variableOverrides.length +
    config.fileOverrides.length
  );
}
