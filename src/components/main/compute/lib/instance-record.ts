import { MOCK_ORGANIZATION } from "../catalog/resources";
import type {
  ComputeActivityEvent,
  ComputeInstanceRecord,
  ComputeNetworkRuntime,
  ComputeProvisioningState,
  NfsMountRecord,
  PlacementPreference,
} from "../mock/types";
import { hasPlacementEarlyAccessSelection } from "./placement-early-access";
import type { ProvisioningDemoPace } from "@/lib/provisioning-demo-timing";
import type { ComputeInstanceFormValues } from "./schema";

function nowIso() {
  return new Date().toISOString();
}

function demoPrivateIp() {
  return `10.24.${Math.floor(Math.random() * 180) + 10}.${Math.floor(Math.random() * 180) + 10}`;
}

export function initialProvisioningState(
  stageMs?: number,
  demoPace?: ProvisioningDemoPace,
): ComputeProvisioningState {
  return {
    stageIndex: 0,
    failed: false,
    startedAt: nowIso(),
    ...(stageMs != null ? { stageMs } : {}),
    ...(demoPace ? { demoPace } : {}),
  };
}

export function buildComputeInstanceFromForm(
  id: string,
  form: ComputeInstanceFormValues,
  options?: {
    privateIp?: string;
    sourceConfigurationId?: string;
  },
): ComputeInstanceRecord {
  const ts = nowIso();
  const network: ComputeNetworkRuntime = {
    vpcId: form.vpcId,
    subnetId: form.subnetId,
    subnetOcid:
      form.primaryNetworkMode === "subnet_ocid" ? form.subnetOcid?.trim() : undefined,
    vnicName: form.vnicName || undefined,
    privateIpv4: options?.privateIp ?? demoPrivateIp(),
    publicIpv4: form.assignPublicIpv4 ? undefined : undefined,
    nsgIds: form.nsgIds,
    privateDnsEnabled: form.privateDnsEnabled,
    fqdn: form.fqdn || undefined,
  };

  const nfsMounts: NfsMountRecord[] = form.nfsMounts.map((m) => ({ ...m }));
  const placementPreferences: PlacementPreference[] = hasPlacementEarlyAccessSelection(form)
    ? form.placementPreferences.map((p) => ({ ...p }))
    : [];

  const created: ComputeActivityEvent = {
    id: `evt-${id}-created`,
    timestamp: ts,
    type: "lifecycle",
    summary: "Instance create requested",
    detail: "Mock provisioning started; no infrastructure was allocated.",
    initiator: "customer",
  };

  return {
    id,
    organizationId: MOCK_ORGANIZATION.id,
    form: { ...form },
    lifecycleStatus: "PROVISIONING",
    network,
    bootVolume: {
      sizeGb: form.bootVolumeSizeGb,
      encryptionLabel: form.bootVolumeEncryptionLabel,
    },
    nfsMounts,
    placementPreferences,
    tags: form.tags.map((t) => ({ ...t })),
    activity: [created],
    provisioning: initialProvisioningState(),
    createdAt: ts,
    updatedAt: ts,
    sourceConfigurationId: options?.sourceConfigurationId,
  };
}

export function appendComputeActivity(
  record: ComputeInstanceRecord,
  event: Omit<ComputeActivityEvent, "id" | "timestamp"> & {
    id?: string;
    timestamp?: string;
  },
): ComputeInstanceRecord {
  const next: ComputeActivityEvent = {
    id: event.id ?? `evt-${record.id}-${Date.now().toString(36)}`,
    timestamp: event.timestamp ?? nowIso(),
    type: event.type,
    summary: event.summary,
    detail: event.detail,
    initiator: event.initiator ?? "customer",
  };
  return {
    ...record,
    activity: [next, ...record.activity],
    updatedAt: next.timestamp,
  };
}