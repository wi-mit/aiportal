import { z } from "zod";
import { STORAGE_TYPES, MOCK_REGIONS } from "@/components/main/infrastructure/gpu-instances/mock/catalog";
import { BOOT_SIZE_PRESETS } from "@/components/main/infrastructure/gpu-instances/mock/storage-catalog";

const regionIds = MOCK_REGIONS.map((r) => r.id);
const typeIds = STORAGE_TYPES.filter((t) => t.available).map((t) => t.id);

export const createVolumeSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(3, "Name is required")
      .max(64)
      .regex(/^[a-z0-9][a-z0-9-]*[a-z0-9]$|^[a-z0-9]$/i, "Invalid name"),
    description: z.string().max(500).optional(),
    regionId: z.enum(regionIds as [string, ...string[]]),
    storageTypeId: z.enum(typeIds as [string, ...string[]]),
    sizePreset: z.enum(["100", "200", "500", "custom"]),
    customSizeGb: z.number().optional(),
    attachEnabled: z.boolean(),
    instanceId: z.string().optional(),
  })
  .superRefine((val, ctx) => {
    const type = STORAGE_TYPES.find((t) => t.id === val.storageTypeId);
    let size =
      val.sizePreset === "custom"
        ? val.customSizeGb
        : Number(val.sizePreset);
    if (!Number.isFinite(size)) {
      ctx.addIssue({ code: "custom", message: "Invalid size", path: ["customSizeGb"] });
      return;
    }
    const min = type?.minBootGb ?? 50;
    const max = type?.maxBootGb ?? 4000;
    if ((size ?? 0) < min || (size ?? 0) > max) {
      ctx.addIssue({
        code: "custom",
        message: `Size must be between ${min} and ${max} GB`,
        path: ["customSizeGb"],
      });
    }
    if (!BOOT_SIZE_PRESETS.includes(size as (typeof BOOT_SIZE_PRESETS)[number]) && val.sizePreset !== "custom") {
      // preset ok
    }
    if (val.attachEnabled && !val.instanceId) {
      ctx.addIssue({ code: "custom", message: "Select an instance", path: ["instanceId"] });
    }
  });

export const createBucketSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3)
    .max(63)
    .regex(/^[a-z0-9][a-z0-9.-]*[a-z0-9]$/, "Use lowercase letters, numbers, dots, and hyphens"),
  regionId: z.enum(regionIds as [string, ...string[]]),
});

export const createSnapshotSchema = z.object({
  name: z.string().trim().min(3).max(64),
  description: z.string().max(500).optional(),
  sourceVolumeId: z.string().min(1),
});