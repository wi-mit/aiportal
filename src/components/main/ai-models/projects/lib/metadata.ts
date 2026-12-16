export type MetadataRow = { key: string; value: string };

const KEY_PATTERN = /^[a-zA-Z][a-zA-Z0-9_.-]{0,62}$/;

export function recordToRows(record: Record<string, string> | undefined): MetadataRow[] {
  if (!record) {
    return [];
  }
  return Object.entries(record).map(([key, value]) => ({ key, value }));
}

export function rowsToRecord(rows: MetadataRow[]): Record<string, string> {
  const out: Record<string, string> = {};
  for (const row of rows) {
    const key = row.key.trim();
    if (!key) {
      continue;
    }
    out[key] = row.value;
  }
  return out;
}

export type MetadataRowIssue = "keyRequired" | "invalidKey" | "duplicateKey";

export function validateMetadataRows(rows: MetadataRow[]): MetadataRowIssue | null {
  const seen = new Set<string>();
  for (const row of rows) {
    const key = row.key.trim();
    if (!key && row.value.trim()) {
      return "keyRequired";
    }
    if (!key) {
      continue;
    }
    if (!KEY_PATTERN.test(key)) {
      return "invalidKey";
    }
    const normalized = key.toLowerCase();
    if (seen.has(normalized)) {
      return "duplicateKey";
    }
    seen.add(normalized);
  }
  return null;
}