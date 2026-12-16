export const PROVISIONING_FINAL_PAUSE_MS = 600;

/** Product “Standard” (default) ≈ realistic pace; `fast` = shortened demo path. */
export const PROVISIONING_TARGET_MS = {
  standard: 120_000,
  fast: 30_000,
} as const;

export type ProvisioningDemoPace = keyof typeof PROVISIONING_TARGET_MS;

/** @deprecated Persisted mock data may still contain `vip` (pre–pace rename). */
export type LegacyProvisioningDemoPace = ProvisioningDemoPace | "vip";

export type PersistedProvisioningMeta = {
  stageMs?: number;
  demoPace?: ProvisioningDemoPace;
  startedAt?: string;
};

export type PersistedProvisioningMetaInput = {
  stageMs?: number;
  demoPace?: LegacyProvisioningDemoPace;
  startedAt?: string;
};

export function normalizeDemoPace(
  pace?: LegacyProvisioningDemoPace | null,
): ProvisioningDemoPace {
  if (pace === "fast") return "fast";
  if (pace === "vip") return "standard";
  return "standard";
}

export function isFastDemoPace(
  pace?: LegacyProvisioningDemoPace | null,
): boolean {
  return normalizeDemoPace(pace) === "fast";
}

export function paceFromFastDemoToggle(fastDemoMode: boolean): ProvisioningDemoPace {
  return fastDemoMode ? "fast" : "standard";
}

/** Keep launch pace and timing when simulation updates stage index. */
export function pickPersistedProvisioningMeta(
  existing?: PersistedProvisioningMetaInput | null,
): PersistedProvisioningMeta {
  if (!existing) {
    return {};
  }
  const demoPace = existing.demoPace
    ? normalizeDemoPace(existing.demoPace)
    : undefined;
  return {
    ...(existing.stageMs != null ? { stageMs: existing.stageMs } : {}),
    ...(demoPace ? { demoPace } : {}),
    ...(existing.startedAt ? { startedAt: existing.startedAt } : {}),
  };
}

/** Per-stage delay so steps + final pause ≈ target total duration (mock simulation). */
export function resolveProvisioningStageMs(
  pace: ProvisioningDemoPace | LegacyProvisioningDemoPace = "standard",
  stageCount: number,
): number {
  const normalized = normalizeDemoPace(pace);
  const target = PROVISIONING_TARGET_MS[normalized];
  const perStage = (target - PROVISIONING_FINAL_PAUSE_MS) / Math.max(1, stageCount);
  return Math.max(200, Math.round(perStage));
}