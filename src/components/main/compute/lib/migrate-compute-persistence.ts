import type { ComputeInstanceRecord } from "../mock/types";

const INSTANCE_ID_REWRITES: Record<string, string> = {
  "cmp-inst-demo-01": "cmp-inst-gitex-01",
  "cmp-inst-demo-02": "cmp-inst-gitex-02",
  "cmp-inst-demo-03": "cmp-inst-gitex-03",
  "cmp-inst-demo-04": "cmp-inst-gitex-04",
  "cmp-inst-demo-05": "cmp-inst-gitex-05",
};

function scrubInstanceName(name: string): string {
  return name.replace(/gpu-compute-demo/gi, "gpu-compute-prod");
}

export function migrateComputeInstanceRecord(
  record: ComputeInstanceRecord,
): ComputeInstanceRecord {
  const nextId = INSTANCE_ID_REWRITES[record.id] ?? record.id;
  const namePatched = scrubInstanceName(record.form.instanceName);
  const fqdnPatched = record.network.fqdn
    ? scrubInstanceName(record.network.fqdn)
    : record.network.fqdn;

  if (
    nextId === record.id &&
    namePatched === record.form.instanceName &&
    fqdnPatched === record.network.fqdn
  ) {
    return record;
  }

  return {
    ...record,
    id: nextId,
    form: {
      ...record.form,
      instanceName: namePatched,
      fqdn: record.form.fqdn ? scrubInstanceName(record.form.fqdn) : record.form.fqdn,
    },
    network: {
      ...record.network,
      fqdn: fqdnPatched,
    },
  };
}

export function migrateComputeInstancesList(input: ComputeInstanceRecord[]): {
  records: ComputeInstanceRecord[];
  changed: boolean;
  idMap: Map<string, string>;
} {
  const idMap = new Map<string, string>();
  let changed = false;
  const records = input.map((r) => {
    const migrated = migrateComputeInstanceRecord(r);
    if (migrated.id !== r.id) {
      idMap.set(r.id, migrated.id);
      changed = true;
    }
    if (migrated !== r) {
      changed = true;
    }
    return migrated;
  });
  return { records, changed, idMap };
}