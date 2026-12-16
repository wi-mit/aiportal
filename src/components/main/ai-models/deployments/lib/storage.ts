export const AI_DEPLOYMENT_STORAGE_KEYS = {
  deployments: "ai-models:deployments",
  endpoints: "ai-models:endpoints",
  apiKeys: "ai-models:api-keys",
  budget: "ai-models:budget",
  wizardDraft: "ai-models:deployment-draft",
  provisioningPrefix: "ai-models:provisioning:",
  customerModels: "ai-models:customer-models",
  activityLog: "ai-models:activity-log",
  rateLimitPolicies: "ai-models:rate-limit-policies",
  dashboardWidgets: "ai-models:dashboard-widget-prefs",
  modelRegistrationDraft: "ai-models:model-registration-draft",
} as const;

export function readJsonStorage<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") {
    return fallback;
  }
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) {
      return fallback;
    }
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeJsonStorage<T>(key: string, value: T): void {
  if (typeof window === "undefined") {
    return;
  }
  window.localStorage.setItem(key, JSON.stringify(value));
}

export function removeJsonStorage(key: string): void {
  if (typeof window === "undefined") {
    return;
  }
  window.localStorage.removeItem(key);
}
