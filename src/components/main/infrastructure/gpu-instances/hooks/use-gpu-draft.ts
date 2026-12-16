"use client";

import { reconcilePresentationNetworkForm } from "../lib/example-form-values";
import {
  getDefaultFormValues,
  stepFieldMap,
  type GpuInstanceFormSchema,
  type WizardStepId,
} from "../lib/schema";
import {
  readJsonStorage,
  removeStorageKey,
  STORAGE_KEYS,
  writeJsonStorage,
} from "../lib/storage";
import { useCallback, useEffect, useState } from "react";

export type GpuWizardDraft = {
  form: GpuInstanceFormSchema;
  step?: WizardStepId;
  furthestStepIndex?: number;
};

function isFormOnlyDraft(
  value: GpuInstanceFormSchema | GpuWizardDraft | null,
): value is GpuInstanceFormSchema {
  return Boolean(value && "instanceName" in value && !("form" in value));
}

const VALID_STEP_IDS = new Set(Object.keys(stepFieldMap));
const LEGACY_MERGED_VM = "vm";

function migrateWizardStep(step?: string): WizardStepId | undefined {
  if (!step) {
    return undefined;
  }
  if (step === LEGACY_MERGED_VM) {
    return "basic";
  }
  if (VALID_STEP_IDS.has(step)) {
    return step as WizardStepId;
  }
  return "basic";
}

/** Maps saved furthest index from older 5-step (merged VM) or 6-step wizards to 7-step indices. */
function migrateFurthestStepIndex(
  index: number | undefined,
  legacyStep?: string,
): number {
  if (index == null) {
    return 0;
  }
  if (legacyStep === LEGACY_MERGED_VM) {
    const fiveToSeven: Record<number, number> = {
      0: 0,
      1: 3,
      2: 4,
      3: 5,
      4: 6,
    };
    return fiveToSeven[index] ?? Math.min(6, index);
  }
  return Math.min(6, Math.max(0, index));
}

function migrateEndpointFields(
  form: GpuInstanceFormSchema,
  defaults: GpuInstanceFormSchema,
): Partial<GpuInstanceFormSchema> {
  return {
    endpointEnabled: form.endpointEnabled ?? defaults.endpointEnabled,
    endpointName: form.endpointName ?? defaults.endpointName,
    endpointHostname: form.endpointHostname ?? defaults.endpointHostname,
    endpointApplicationPort:
      form.endpointApplicationPort ?? defaults.endpointApplicationPort,
    endpointExposureType: form.endpointExposureType ?? defaults.endpointExposureType,
    endpointBackendProtocol:
      form.endpointBackendProtocol ?? defaults.endpointBackendProtocol,
    endpointTlsMode: form.endpointTlsMode || defaults.endpointTlsMode,
    endpointCertificateId: form.endpointCertificateId ?? defaults.endpointCertificateId,
    endpointRedirectHttps: form.endpointRedirectHttps ?? defaults.endpointRedirectHttps,
    endpointHealthPath: form.endpointHealthPath ?? defaults.endpointHealthPath,
    endpointCustomCertDemoName:
      form.endpointCustomCertDemoName ?? defaults.endpointCustomCertDemoName,
    endpointCustomCertReady: false,
    clusterMode: form.clusterMode ?? defaults.clusterMode,
    clusterId: form.clusterId ?? defaults.clusterId,
    partitionProfileId: form.partitionProfileId ?? defaults.partitionProfileId,
  };
}

const COALESCE_IF_EMPTY: (keyof GpuInstanceFormSchema)[] = [
  "instanceName",
  "displayName",
  "projectId",
  "regionId",
  "gpuOfferingId",
  "computeProfileId",
  "environmentImageId",
  "environmentVersion",
  "imageId",
  "imageVersion",
  "vpcId",
  "subnetId",
  "sshKeyId",
  "securityGroupId",
  "trustedSourceCidr",
  "bootDiskName",
];

function coalesceEmptyWizardFields(
  merged: GpuInstanceFormSchema,
  defaults: GpuInstanceFormSchema,
): GpuInstanceFormSchema {
  const next = { ...merged };
  for (const key of COALESCE_IF_EMPTY) {
    const value = next[key];
    if (value === "" || value === undefined || value === null) {
      (next as Record<string, unknown>)[key] = defaults[key];
    }
  }
  if (!next.workloadType) {
    next.workloadType = defaults.workloadType;
  }
  if (!next.environmentType) {
    next.environmentType = defaults.environmentType;
  }
  return next;
}

function migrateNetworkFields(
  form: GpuInstanceFormSchema,
  defaults: GpuInstanceFormSchema,
): Partial<GpuInstanceFormSchema> {
  return {
    privateIpMode: form.privateIpMode ?? defaults.privateIpMode,
    manualPrivateIp: form.manualPrivateIp ?? defaults.manualPrivateIp,
    publicIpMode: form.publicIpMode ?? (form.publicIpEnabled ? "DYNAMIC" : "NONE"),
    reservedPublicIpId: form.reservedPublicIpId ?? defaults.reservedPublicIpId,
    securityPreset: form.securityPreset ?? defaults.securityPreset,
    trustedSourceCidr: form.trustedSourceCidr ?? defaults.trustedSourceCidr,
    sshUsername: form.sshUsername?.trim() ? form.sshUsername : defaults.sshUsername,
    dnsMode: form.dnsMode ?? defaults.dnsMode,
    customDnsPrimary: form.customDnsPrimary ?? defaults.customDnsPrimary,
    customDnsSecondary: form.customDnsSecondary ?? defaults.customDnsSecondary,
  };
}

function migrateAdditionalVolumes(
  volumes: GpuInstanceFormSchema["additionalVolumes"] | undefined,
): GpuInstanceFormSchema["additionalVolumes"] {
  if (!volumes?.length) {
    return [];
  }
  return volumes.map((vol) => ({
    id: vol.id || `vol-${globalThis.crypto?.randomUUID?.() ?? Date.now()}`,
    source: vol.source ?? "NEW",
    name: vol.name ?? "",
    existingVolumeId: vol.existingVolumeId ?? "",
    sizeGb: vol.sizeGb ?? 100,
    storageTypeId: vol.storageTypeId || "standard-ssd",
    deleteOnTermination: vol.deleteOnTermination ?? false,
    attachmentMode: vol.attachmentMode ?? "READ_WRITE",
    mountPath: vol.mountPath ?? "/data",
    autoMount: vol.autoMount ?? true,
  }));
}

function normalizeDraft(
  raw: GpuInstanceFormSchema | GpuWizardDraft | null,
): GpuWizardDraft | null {
  if (!raw) {
    return null;
  }
  const defaults = getDefaultFormValues();
  const mergeForm = (partial: GpuInstanceFormSchema): GpuInstanceFormSchema => {
    const merged: GpuInstanceFormSchema = {
      ...defaults,
      ...partial,
      additionalVolumes: migrateAdditionalVolumes(partial.additionalVolumes),
      bootDiskName: partial.bootDiskName?.trim()
        ? partial.bootDiskName
        : defaults.bootDiskName,
      bootDeleteWithInstance:
        partial.bootDeleteWithInstance ?? defaults.bootDeleteWithInstance,
      ...migrateNetworkFields(partial, defaults),
      ...migrateEndpointFields(partial, defaults),
    };
    return reconcilePresentationNetworkForm(
      coalesceEmptyWizardFields(merged, defaults),
      defaults,
    );
  };
  if (isFormOnlyDraft(raw)) {
    return { form: mergeForm(raw) };
  }
  const legacyStep = raw.step as string | undefined;
  return {
    form: mergeForm(raw.form),
    step: migrateWizardStep(legacyStep),
    furthestStepIndex: migrateFurthestStepIndex(raw.furthestStepIndex, legacyStep),
  };
}

export function useGpuDraft() {
  const [hasDraft, setHasDraft] = useState(false);

  const loadDraft = useCallback((): GpuWizardDraft | null => {
    return normalizeDraft(
      readJsonStorage<GpuInstanceFormSchema | GpuWizardDraft | null>(
        STORAGE_KEYS.draft,
        null,
      ),
    );
  }, []);

  useEffect(() => {
    setHasDraft(Boolean(loadDraft()));
  }, [loadDraft]);

  const saveDraft = useCallback((draft: GpuWizardDraft) => {
    writeJsonStorage(STORAGE_KEYS.draft, {
      ...draft,
      form: { ...draft.form, endpointCustomCertReady: false },
    });
    setHasDraft(true);
  }, []);

  const clearDraft = useCallback(() => {
    removeStorageKey(STORAGE_KEYS.draft);
    setHasDraft(false);
  }, []);

  const defaultValues = getDefaultFormValues();

  return {
    hasDraft,
    loadDraft,
    saveDraft,
    clearDraft,
    defaultValues,
  };
}