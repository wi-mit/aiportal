const ENV_NAME_REGEX = /^[A-Za-z_][A-Za-z0-9_]*$/;

export interface NotebookEnvVar {
  name: string;
  value: string;
}

export function parseEnvVarJson(json: string): NotebookEnvVar[] {
  const parsed = JSON.parse(json) as unknown;
  if (!Array.isArray(parsed)) {
    throw new Error("invalid_array");
  }
  return parsed.map((item) => {
    if (typeof item !== "string") {
      throw new Error("invalid_element");
    }
    const idx = item.indexOf("=");
    if (idx <= 0) {
      throw new Error("invalid_pair");
    }
    const name = item.slice(0, idx).trim();
    const value = item.slice(idx + 1);
    if (!ENV_NAME_REGEX.test(name)) {
      throw new Error("invalid_name");
    }
    return { name, value };
  });
}

export function serializeEnvVarJson(vars: NotebookEnvVar[]): string {
  const lines = vars.map((v) => `${v.name}=${v.value}`);
  return JSON.stringify(lines, null, 2);
}

export function validateEnvironmentVariables(vars: NotebookEnvVar[]): string | null {
  const seen = new Set<string>();
  for (const row of vars) {
    const name = row.name.trim();
    if (!name) {
      return "empty_name";
    }
    if (!ENV_NAME_REGEX.test(name)) {
      return "invalid_name";
    }
    if (seen.has(name)) {
      return "duplicate";
    }
    seen.add(name);
    if (row.value.length > 4096) {
      return "value_too_long";
    }
  }
  if (vars.length > 64) {
    return "too_many";
  }
  return null;
}

export function serializeEnvironmentVariablesForAdapter(vars: NotebookEnvVar[]): string[] {
  return vars.map((v) => `${v.name}=${v.value}`);
}