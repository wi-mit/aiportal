import {
  ENVIRONMENT_CATALOG,
  ENVIRONMENT_OS_OPTIONS,
  MOCK_CUSTOM_ENVIRONMENT_ENABLED,
} from "../mock/environment-catalog";
import type {
  CompatibilityStatus,
  EnvironmentCatalogEntry,
  EnvironmentImageVersion,
  EnvironmentType,
} from "../mock/environment-types";
import type { GpuInstanceFormSchema } from "./schema";

export function getEnvironmentEntry(id: string): EnvironmentCatalogEntry | undefined {
  return ENVIRONMENT_CATALOG.find((e) => e.id === id);
}

export function getPublishedVersion(entry: EnvironmentCatalogEntry, versionId: string) {
  return entry.versions.find((v) => v.id === versionId);
}

export function isEnvironmentEligible(
  entry: EnvironmentCatalogEntry,
  form: Pick<
    GpuInstanceFormSchema,
    "regionId" | "gpuOfferingId"
  >,
): CompatibilityStatus {
  if (entry.status === "UNAVAILABLE") {
    return "UNAVAILABLE";
  }
  if (!form.regionId || !form.gpuOfferingId) {
    return "UNKNOWN";
  }
  if (!entry.supportedRegionIds.includes(form.regionId)) {
    return "UNAVAILABLE";
  }
  if (!entry.supportedGpuOfferingIds.includes(form.gpuOfferingId)) {
    return "INCOMPATIBLE";
  }
  return "COMPATIBLE";
}

export function listCompatibleEnvironments(
  form: Pick<GpuInstanceFormSchema, "regionId" | "gpuOfferingId">,
  type?: EnvironmentType,
): EnvironmentCatalogEntry[] {
  if (!form.regionId || !form.gpuOfferingId) {
    return [];
  }
  return ENVIRONMENT_CATALOG.filter((entry) => {
    if (type && entry.type !== type) {
      return false;
    }
    return isEnvironmentEligible(entry, form) === "COMPATIBLE";
  });
}

export function listCompatibleTypes(
  form: Pick<GpuInstanceFormSchema, "regionId" | "gpuOfferingId">,
): EnvironmentType[] {
  const types = new Set<EnvironmentType>();
  for (const entry of listCompatibleEnvironments(form)) {
    types.add(entry.type);
  }
  if (MOCK_CUSTOM_ENVIRONMENT_ENABLED) {
    types.add("CUSTOM_VM");
    types.add("CUSTOM_CONTAINER");
  }
  return Array.from(types);
}

export function listOsOptionsForType(
  form: Pick<GpuInstanceFormSchema, "regionId" | "gpuOfferingId">,
  type: EnvironmentType,
) {
  const entries = listCompatibleEnvironments(form, type);
  const osIds = new Set(entries.map((e) => e.osId));
  return ENVIRONMENT_OS_OPTIONS.filter((o) => osIds.has(o.id));
}

export function listImagesForOs(
  form: Pick<GpuInstanceFormSchema, "regionId" | "gpuOfferingId">,
  type: EnvironmentType,
  osId: string,
) {
  return listCompatibleEnvironments(form, type).filter((e) => e.osId === osId);
}

export function getSelectableVersions(entry: EnvironmentCatalogEntry) {
  return entry.versions.filter((v) => v.status === "PUBLISHED");
}

export function recommendEnvironmentType(
  form: Pick<GpuInstanceFormSchema, "workloadType" | "regionId" | "gpuOfferingId">,
): EnvironmentType | undefined {
  const compatible = listCompatibleEnvironments(form);
  if (compatible.length === 0) {
    return undefined;
  }
  if (form.workloadType === "ai_training") {
    const pytorch = compatible.find((e) => e.type === "PYTORCH");
    if (pytorch) {
      return "PYTORCH";
    }
  }
  const recommended = compatible.find((e) => e.isRecommended && e.type === "UBUNTU_CUDA");
  if (recommended) {
    return "UBUNTU_CUDA";
  }
  return compatible[0]?.type;
}

export function suggestDefaultEnvironment(
  form: GpuInstanceFormSchema,
): Partial<GpuInstanceFormSchema> | null {
  const type = recommendEnvironmentType(form) ?? "UBUNTU_CUDA";
  const entries = listCompatibleEnvironments(form, type);
  const entry =
    entries.find((e) => e.isRecommended) ??
  entries.find((e) => e.osId === "ubuntu-24-04") ??
    entries[0];
  if (!entry) {
    return null;
  }
  const version = getSelectableVersions(entry)[0];
  if (!version) {
    return null;
  }
  return applyEnvironmentSelection(form, entry, version);
}

export function applyEnvironmentSelection(
  _form: GpuInstanceFormSchema,
  entry: EnvironmentCatalogEntry,
  version: EnvironmentImageVersion,
): Partial<GpuInstanceFormSchema> {
  return {
    environmentType: entry.type,
    environmentImageId: entry.id,
    environmentVersion: version.id,
    environmentOsId: entry.osId,
    imageCategory: entry.imageCategory,
    imageId: entry.bootImageKey,
    imageVersion: version.label,
    bootDiskSizeGb: Math.max(_form.bootDiskSizeGb || 0, entry.minimumBootDiskGb),
  };
}

export function getMinimumBootDiskGb(form: GpuInstanceFormSchema): number | null {
  if (!form.environmentImageId) {
    return null;
  }
  return getEnvironmentEntry(form.environmentImageId)?.minimumBootDiskGb ?? null;
}

export function sanitizeEnvironmentAfterInfrastructureChange(
  form: GpuInstanceFormSchema,
): Partial<GpuInstanceFormSchema> {
  const patch: Partial<GpuInstanceFormSchema> = {};
  if (!form.environmentImageId) {
    return patch;
  }
  const entry = getEnvironmentEntry(form.environmentImageId);
  if (!entry || isEnvironmentEligible(entry, form) !== "COMPATIBLE") {
    patch.environmentType = "";
    patch.environmentImageId = "";
    patch.environmentVersion = "";
    patch.environmentOsId = "";
    patch.imageId = "";
    patch.imageVersion = "";
    return patch;
  }
  const version = form.environmentVersion
    ? getPublishedVersion(entry, form.environmentVersion)
    : undefined;
  if (!version || version.status !== "PUBLISHED") {
    const next = getSelectableVersions(entry)[0];
    if (next) {
      Object.assign(patch, applyEnvironmentSelection(form, entry, next));
    } else {
      patch.environmentImageId = "";
      patch.imageId = "";
      patch.imageVersion = "";
    }
  }
  const minDisk = entry.minimumBootDiskGb;
  if (form.bootDiskSizeGb < minDisk) {
    patch.bootDiskSizeGb = minDisk;
  }
  return patch;
}

export interface EnvironmentStepValidationIssue {
  field: keyof GpuInstanceFormSchema;
  message: string;
}

export function validateEnvironmentStep(
  form: GpuInstanceFormSchema,
): EnvironmentStepValidationIssue[] {
  const issues: EnvironmentStepValidationIssue[] = [];

  if (!form.gpuOfferingId || !form.regionId || !form.computeProfileId) {
    issues.push({
      field: "environmentType",
      message: "Select a GPU configuration before choosing an environment.",
    });
    return issues;
  }

  if (!form.environmentType) {
    issues.push({ field: "environmentType", message: "Select an environment type." });
    return issues;
  }

  if (
    (form.environmentType === "CUSTOM_VM" ||
      form.environmentType === "CUSTOM_CONTAINER") &&
    !MOCK_CUSTOM_ENVIRONMENT_ENABLED
  ) {
    issues.push({
      field: "environmentType",
      message: "Custom environments are not enabled in this demo.",
    });
    return issues;
  }

  if (!form.environmentImageId) {
    issues.push({
      field: "environmentImageId",
      message: "Select an environment image.",
    });
    return issues;
  }

  const entry = getEnvironmentEntry(form.environmentImageId);
  if (!entry) {
    issues.push({
      field: "environmentImageId",
      message: "Selected environment image is no longer in the catalog.",
    });
    return issues;
  }

  const status = isEnvironmentEligible(entry, form);
  if (status !== "COMPATIBLE") {
    issues.push({
      field: "environmentImageId",
      message: "The selected environment is not compatible with the current GPU and region.",
    });
    return issues;
  }

  if (!form.environmentVersion) {
    issues.push({
      field: "environmentVersion",
      message: "Select an image version.",
    });
    return issues;
  }

  const version = getPublishedVersion(entry, form.environmentVersion);
  if (!version || version.status !== "PUBLISHED") {
    issues.push({
      field: "environmentVersion",
      message: "This image version is deprecated or unavailable.",
    });
  }

  if (!form.imageId || !form.imageVersion) {
    issues.push({
      field: "imageId",
      message: "Boot image reference is incomplete.",
    });
  }

  const names = new Set<string>();
  for (const row of form.environmentVariables ?? []) {
    if (!row.name.trim() && !row.value.trim()) {
      continue;
    }
    if (!row.name.trim()) {
      issues.push({
        field: "environmentVariables",
        message: "Environment variable names cannot be empty.",
      });
      break;
    }
    if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(row.name)) {
      issues.push({
        field: "environmentVariables",
        message: `Invalid environment variable name: ${row.name}`,
      });
      break;
    }
    if (names.has(row.name)) {
      issues.push({
        field: "environmentVariables",
        message: `Duplicate environment variable: ${row.name}`,
      });
      break;
    }
    names.add(row.name);
  }

  if (form.startupMode === "cloud_init" && (form.startupScript?.length ?? 0) > 4000) {
    issues.push({
      field: "startupScript",
      message: "Startup script exceeds the 4000 character demo limit.",
    });
  }

  return issues;
}

export function getResolvedEnvironmentDisplay(form: GpuInstanceFormSchema) {
  const entry = form.environmentImageId
    ? getEnvironmentEntry(form.environmentImageId)
    : undefined;
  const version = entry && form.environmentVersion
    ? getPublishedVersion(entry, form.environmentVersion)
    : undefined;
  return { entry, version };
}