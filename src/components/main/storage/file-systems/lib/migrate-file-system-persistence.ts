import type { FileSystemRecord } from "../mock/types";

export const AIPORTAL_PLATFORM_ENCRYPTION_LABEL =
  "Platform Policy: AiPortal-managed encryption";

function normalizeEncryptionPolicyLabel(label: string): string {
  if (/du-managed/i.test(label)) {
    return label.replace(/du-managed/gi, "AiPortal-managed");
  }
  if (/DeFiTech-managed encryption$/i.test(label.trim())) {
    return AIPORTAL_PLATFORM_ENCRYPTION_LABEL;
  }
  return label;
}

/** Rewrite legacy `nhai` / `du-managed` fields in browser-persisted file systems. */
export function migrateFileSystemRecord(record: FileSystemRecord): {
  record: FileSystemRecord;
  changed: boolean;
} {
  let next = record;
  let changed = false;

  if ((record.sourceProvider as string) === "nhai") {
    next = { ...next, sourceProvider: "aiportal" };
    changed = true;
  }

  const encryptionPolicyLabel = normalizeEncryptionPolicyLabel(
    next.encryptionPolicyLabel,
  );
  if (encryptionPolicyLabel !== next.encryptionPolicyLabel) {
    next = { ...next, encryptionPolicyLabel };
    changed = true;
  }

  return { record: next, changed };
}

export function migrateFileSystemsList(records: FileSystemRecord[]): {
  records: FileSystemRecord[];
  changed: boolean;
} {
  let changed = false;
  const rows = records.map((row) => {
    const migrated = migrateFileSystemRecord(row);
    if (migrated.changed) {
      changed = true;
    }
    return migrated.record;
  });
  return { records: rows, changed };
}