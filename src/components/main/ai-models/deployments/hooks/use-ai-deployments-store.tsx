"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { getComputePlan } from "../mock/compute-plans";
import { SEED_API_KEYS } from "../mock/seed-api-keys";
import { SEED_DEPLOYMENTS, SEED_ENDPOINTS } from "../mock/seed-deployments";
import {
  DEPLOYMENT_PROVISIONING_STAGES,
  type ApiKeyRecord,
  type BudgetPolicy,
  type DeploymentLifecycleEvent,
  type DeploymentProvisioningState,
  type DeploymentSimulatedTestRecord,
  type DeploymentStatus,
  type ModelDeploymentRecord,
  type ModelEndpointRecord,
} from "../mock/types";
import {
  type ProvisioningDemoPace,
  resolveProvisioningStageMs,
} from "@/lib/provisioning-demo-timing";
import type { DeploymentWizardSchema } from "../lib/schema";
import {
  AI_DEPLOYMENT_STORAGE_KEYS,
  readJsonStorage,
  writeJsonStorage,
} from "../lib/storage";
import type { CustomerModelRecord } from "../../lib/customer-model-types";
import { SEED_CUSTOMER_MODELS } from "../../mock/seed-customer-models";
import type { AiActivityEvent } from "../../lib/activity-log";
import { createActivityEvent } from "../../lib/activity-log";
import type { DeploymentRateLimitPolicy } from "../../lib/rate-limit-types";
import {
  defaultDashboardVisibility,
  normalizeDashboardVisibility,
  type DashboardWidgetVisibility,
} from "../../lib/dashboard-widgets";
import { registerCustomerModelsGetter } from "../../lib/model-registry";
import {
  migrateDeploymentsList,
  migrateEndpointsList,
} from "../lib/migrate-deployment-persistence";
import {
  registerModelServicePlaygroundSecret,
  registerSecretForDeploymentsUsingApiKey,
  syncSeedModelServicePlaygroundKeys,
} from "@/lib/sync-model-service-playground-keys";

const DEFAULT_BUDGET: BudgetPolicy = {
  monthlyBudgetUsd: 0,
  currentSpendUsd: 0,
  periodStart: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString(),
  periodEnd: new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).toISOString(),
  enforcement: "alert-only",
  thresholds: [50, 80, 100],
  alertAt50: true,
  alertAt80: true,
  alertAt100: true,
};

function generateDeploymentId() {
  return `mdl-dep-${Date.now().toString(36)}`;
}

function generateEndpointId() {
  return `mdl-ep-${Date.now().toString(36)}`;
}

function generateApiKeyId() {
  return `mdl-key-${Date.now().toString(36)}`;
}

function maskKey(secret: string) {
  return `${secret.slice(0, 10)}••••${secret.slice(-4)}`;
}

function buildDemoInferUrl(hostSlug: string) {
  const suffix = Math.random().toString(36).slice(2, 6);
  return `https://${hostSlug}-${suffix}.apps.defitech.dev.hyperai-edge.net`;
}

const PROVISIONING_STAGE_COMPLETE = DEPLOYMENT_PROVISIONING_STAGES.length;

interface AiDeploymentsContextValue {
  deployments: ModelDeploymentRecord[];
  endpoints: ModelEndpointRecord[];
  apiKeys: ApiKeyRecord[];
  budget: BudgetPolicy;
  hydrated: boolean;
  refreshFromStorage: () => void;
  createDeployment: (
    form: DeploymentWizardSchema,
    options?: { provisioningPace?: ProvisioningDemoPace },
  ) => ModelDeploymentRecord;
  getDeployment: (id: string) => ModelDeploymentRecord | undefined;
  getEndpoint: (id: string) => ModelEndpointRecord | undefined;
  getEndpointForDeployment: (deploymentId: string) => ModelEndpointRecord | undefined;
  updateDeployment: (
    id: string,
    patch: Partial<ModelDeploymentRecord>,
  ) => void;
  updateDeploymentStatus: (id: string, status: DeploymentStatus) => void;
  deleteDeployment: (id: string) => void;
  setProvisioningState: (id: string, state: DeploymentProvisioningState) => void;
  finalizeDeploymentSuccess: (id: string) => void;
  createApiKey: (
    input: Omit<ApiKeyRecord, "id" | "maskedKey" | "createdAt" | "status" | "lastUsedAt">,
  ) => { record: ApiKeyRecord; demoSecret: string };
  revokeApiKey: (id: string) => void;
  rotateApiKey: (id: string) => { record: ApiKeyRecord; demoSecret: string };
  updateBudget: (patch: Partial<BudgetPolicy>) => void;
  customerModels: CustomerModelRecord[];
  activityLog: AiActivityEvent[];
  rateLimitPolicies: DeploymentRateLimitPolicy[];
  dashboardWidgetVisibility: DashboardWidgetVisibility;
  upsertCustomerModel: (model: CustomerModelRecord) => void;
  getCustomerModel: (id: string) => CustomerModelRecord | undefined;
  archiveCustomerModel: (id: string) => void;
  appendActivity: (event: Omit<AiActivityEvent, "id" | "createdAt" | "organizationId">) => void;
  getRateLimitPolicy: (deploymentId: string) => DeploymentRateLimitPolicy | undefined;
  saveRateLimitPolicy: (policy: DeploymentRateLimitPolicy) => void;
  setDashboardWidgetVisibility: (visibility: DashboardWidgetVisibility) => void;
  resetDashboardWidgetVisibility: () => void;
  deploymentCountForModel: (modelId: string) => number;
  appendDeploymentLifecycleEvent: (
    deploymentId: string,
    event: Omit<DeploymentLifecycleEvent, "id"> & { id?: string },
  ) => void;
  recordDeploymentSimulatedTest: (
    deploymentId: string,
    record: Omit<DeploymentSimulatedTestRecord, "id">,
  ) => void;
}

const AiDeploymentsContext = createContext<AiDeploymentsContextValue | null>(null);

function mergeMissingSeedDeployments(stored: ModelDeploymentRecord[]) {
  const known = new Set(stored.map((d) => d.id));
  const added = SEED_DEPLOYMENTS.filter((seed) => !known.has(seed.id));
  if (!added.length) {
    return stored;
  }
  return [...stored, ...added];
}

function mergeMissingSeedEndpoints(stored: ModelEndpointRecord[]) {
  const known = new Set(stored.map((e) => e.id));
  const added = SEED_ENDPOINTS.filter((seed) => !known.has(seed.id));
  if (!added.length) {
    return stored;
  }
  return [...stored, ...added];
}

function loadDeployments() {
  let raw = readJsonStorage<ModelDeploymentRecord[]>(
    AI_DEPLOYMENT_STORAGE_KEYS.deployments,
    SEED_DEPLOYMENTS,
  );
  const merged = mergeMissingSeedDeployments(raw);
  const mergedChanged = merged.length !== raw.length;
  raw = merged;
  const { records, changed } = migrateDeploymentsList(raw);
  if (changed || mergedChanged) {
    writeJsonStorage(AI_DEPLOYMENT_STORAGE_KEYS.deployments, records);
  }
  return records;
}

function resolveDeployments(
  hydrated: boolean,
  stateDeployments: ModelDeploymentRecord[],
) {
  return hydrated ? loadDeployments() : stateDeployments;
}

function loadEndpoints() {
  let raw = readJsonStorage<ModelEndpointRecord[]>(
    AI_DEPLOYMENT_STORAGE_KEYS.endpoints,
    SEED_ENDPOINTS,
  );
  const merged = mergeMissingSeedEndpoints(raw);
  const mergedChanged = merged.length !== raw.length;
  raw = merged;
  const { records, changed } = migrateEndpointsList(raw);
  if (changed || mergedChanged) {
    writeJsonStorage(AI_DEPLOYMENT_STORAGE_KEYS.endpoints, records);
  }
  return records;
}

function loadApiKeys() {
  return readJsonStorage<ApiKeyRecord[]>(
    AI_DEPLOYMENT_STORAGE_KEYS.apiKeys,
    SEED_API_KEYS,
  );
}

function loadBudget() {
  const stored = readJsonStorage<BudgetPolicy>(
    AI_DEPLOYMENT_STORAGE_KEYS.budget,
    DEFAULT_BUDGET,
  );
  if (stored.currentSpendUsd === 0 && stored.monthlyBudgetUsd === DEFAULT_BUDGET.monthlyBudgetUsd) {
    return stored;
  }
  const normalized: BudgetPolicy = {
    ...stored,
    currentSpendUsd: 0,
    monthlyBudgetUsd: DEFAULT_BUDGET.monthlyBudgetUsd,
  };
  writeJsonStorage(AI_DEPLOYMENT_STORAGE_KEYS.budget, normalized);
  return normalized;
}

function loadCustomerModels() {
  return readJsonStorage<CustomerModelRecord[]>(
    AI_DEPLOYMENT_STORAGE_KEYS.customerModels,
    SEED_CUSTOMER_MODELS,
  );
}

function loadActivityLog() {
  return readJsonStorage<AiActivityEvent[]>(AI_DEPLOYMENT_STORAGE_KEYS.activityLog, []);
}

function loadRateLimitPolicies() {
  return readJsonStorage<DeploymentRateLimitPolicy[]>(
    AI_DEPLOYMENT_STORAGE_KEYS.rateLimitPolicies,
    [],
  );
}

function loadDashboardPrefs() {
  return normalizeDashboardVisibility(
    readJsonStorage<Partial<DashboardWidgetVisibility> | null>(
      AI_DEPLOYMENT_STORAGE_KEYS.dashboardWidgets,
      null,
    ),
  );
}

function persistAll(
  deployments: ModelDeploymentRecord[],
  endpoints: ModelEndpointRecord[],
  apiKeys: ApiKeyRecord[],
  budget: BudgetPolicy,
  customerModels: CustomerModelRecord[],
  activityLog: AiActivityEvent[],
  rateLimitPolicies: DeploymentRateLimitPolicy[],
  dashboardWidgetVisibility: DashboardWidgetVisibility,
) {
  writeJsonStorage(AI_DEPLOYMENT_STORAGE_KEYS.deployments, deployments);
  writeJsonStorage(AI_DEPLOYMENT_STORAGE_KEYS.endpoints, endpoints);
  writeJsonStorage(AI_DEPLOYMENT_STORAGE_KEYS.apiKeys, apiKeys);
  writeJsonStorage(AI_DEPLOYMENT_STORAGE_KEYS.budget, budget);
  writeJsonStorage(AI_DEPLOYMENT_STORAGE_KEYS.customerModels, customerModels);
  writeJsonStorage(AI_DEPLOYMENT_STORAGE_KEYS.activityLog, activityLog);
  writeJsonStorage(AI_DEPLOYMENT_STORAGE_KEYS.rateLimitPolicies, rateLimitPolicies);
  writeJsonStorage(AI_DEPLOYMENT_STORAGE_KEYS.dashboardWidgets, dashboardWidgetVisibility);
}

function generateRateLimitPolicyId() {
  return `rl-pol-${Date.now().toString(36)}`;
}

export function AiDeploymentsProvider({ children }: { children: ReactNode }) {
  const [deployments, setDeployments] = useState(SEED_DEPLOYMENTS);
  const [endpoints, setEndpoints] = useState(SEED_ENDPOINTS);
  const [apiKeys, setApiKeys] = useState<ApiKeyRecord[]>([]);
  const [budget, setBudget] = useState(DEFAULT_BUDGET);
  const [customerModels, setCustomerModels] = useState(SEED_CUSTOMER_MODELS);
  const [activityLog, setActivityLog] = useState<AiActivityEvent[]>([]);
  const [rateLimitPolicies, setRateLimitPolicies] = useState<DeploymentRateLimitPolicy[]>([]);
  const [dashboardWidgetVisibility, setDashboardWidgetVisibilityState] = useState(
    defaultDashboardVisibility(),
  );
  const [hydrated, setHydrated] = useState(false);

  const snapshot = useCallback(
    () => ({
      deployments,
      endpoints,
      apiKeys,
      budget,
      customerModels,
      activityLog,
      rateLimitPolicies,
      dashboardWidgetVisibility,
    }),
    [
      activityLog,
      apiKeys,
      budget,
      customerModels,
      dashboardWidgetVisibility,
      deployments,
      endpoints,
      rateLimitPolicies,
    ],
  );

  const refreshFromStorage = useCallback(() => {
    setDeployments(loadDeployments());
    setEndpoints(loadEndpoints());
    setApiKeys(loadApiKeys());
    setBudget(loadBudget());
    setCustomerModels(loadCustomerModels());
    setActivityLog(loadActivityLog());
    setRateLimitPolicies(loadRateLimitPolicies());
    setDashboardWidgetVisibilityState(loadDashboardPrefs());
  }, []);

  useEffect(() => {
    registerCustomerModelsGetter(() => customerModels);
  }, [customerModels]);

  useEffect(() => {
    const d = loadDeployments();
    const e = loadEndpoints();
    const k = loadApiKeys();
    const b = loadBudget();
    const cm = loadCustomerModels();
    const al = loadActivityLog();
    const rl = loadRateLimitPolicies();
    const dw = loadDashboardPrefs();
    setDeployments(d);
    setEndpoints(e);
    setApiKeys(k);
    setBudget(b);
    setCustomerModels(cm);
    setActivityLog(al);
    setRateLimitPolicies(rl);
    setDashboardWidgetVisibilityState(dw);
    registerCustomerModelsGetter(() => cm);
    if (
      !readJsonStorage<ModelDeploymentRecord[] | null>(
        AI_DEPLOYMENT_STORAGE_KEYS.deployments,
        null,
      )?.length
    ) {
      persistAll(d, e, k, b, cm, al, rl, dw);
    }
    setHydrated(true);
    void syncSeedModelServicePlaygroundKeys(d);
    const onStorage = (event: StorageEvent) => {
      if (!event.key?.startsWith("ai-models:")) {
        return;
      }
      refreshFromStorage();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [refreshFromStorage]);

  const sync = useCallback(
    (patch: Partial<ReturnType<typeof snapshot>>) => {
      const current = hydrated
        ? {
            deployments: loadDeployments(),
            endpoints: loadEndpoints(),
            apiKeys: loadApiKeys(),
            budget: loadBudget(),
            customerModels: loadCustomerModels(),
            activityLog: loadActivityLog(),
            rateLimitPolicies: loadRateLimitPolicies(),
            dashboardWidgetVisibility: loadDashboardPrefs(),
          }
        : snapshot();
      const next = { ...current, ...patch };
      setDeployments(next.deployments);
      setEndpoints(next.endpoints);
      setApiKeys(next.apiKeys);
      setBudget(next.budget);
      setCustomerModels(next.customerModels);
      setActivityLog(next.activityLog);
      setRateLimitPolicies(next.rateLimitPolicies);
      setDashboardWidgetVisibilityState(next.dashboardWidgetVisibility);
      persistAll(
        next.deployments,
        next.endpoints,
        next.apiKeys,
        next.budget,
        next.customerModels,
        next.activityLog,
        next.rateLimitPolicies,
        next.dashboardWidgetVisibility,
      );
    },
    [hydrated, snapshot],
  );

  const appendActivity = useCallback(
    (event: Omit<AiActivityEvent, "id" | "createdAt" | "organizationId">) => {
      const entry = createActivityEvent(event);
      sync({ activityLog: [entry, ...activityLog].slice(0, 100) });
    },
    [activityLog, sync],
  );

  const createDeployment = useCallback(
    (form: DeploymentWizardSchema, options?: { provisioningPace?: ProvisioningDemoPace }) => {
      const plan = getComputePlan(form.computePlanId);
      const policyId = generateRateLimitPolicyId();
      const enabledRule = form.rateLimitRules.find(
        (r) => r.enabled && r.requestsPerMinute,
      );
      const deploymentId = generateDeploymentId();
      const createdAt = new Date().toISOString();
      const pace = options?.provisioningPace ?? "standard";
      const stageMs = resolveProvisioningStageMs(
        pace,
        DEPLOYMENT_PROVISIONING_STAGES.length,
      );

      const setup = {
        mode: form.apiKeyMode,
        displayName: form.apiKeyDisplayName,
        existingKeyId: form.apiKeyExistingId,
        scope: form.apiKeyScope,
        expiresAt: form.apiKeyExpiresAt ?? null,
        description: form.apiKeyDescription,
        ipRestrictions: form.apiKeyIpRestrictions,
      };

      const record: ModelDeploymentRecord = {
        id: deploymentId,
        name: form.deploymentName,
        displayName: form.displayName,
        deploymentIdentifier: form.deploymentName,
        description: form.description,
        organizationId: "org-gitex-001",
        projectId: form.projectId ?? "org-default",
        workspaceId: form.workspaceId,
        modelAccess: {
          huggingFaceTokenConfigured: Boolean(form.huggingFaceToken?.trim()),
        },
        modelId: form.modelId,
        modelVersion: form.modelVersion,
        regionId: form.regionId,
        environment: form.environment,
        computePlanId: form.computePlanId,
        gpuQuantity: form.gpuQuantity,
        inferenceEngine: plan?.inferenceEngine ?? "vLLM",
        initialReplicas: form.initialReplicas,
        autoscalingEnabled: form.autoscalingEnabled,
        minReplicas: form.autoscalingEnabled ? form.minReplicas : form.initialReplicas,
        maxReplicas: form.autoscalingEnabled ? form.maxReplicas : form.initialReplicas,
        scaleToZero: form.scaleToZero,
        maxConcurrency: form.maxConcurrency,
        requestTimeoutSec: form.requestTimeoutSec,
        endpointName: form.endpointName,
        endpointVisibility: form.endpointVisibility,
        customDomain: form.customDomain,
        rateLimitPerMin: enabledRule?.requestsPerMinute ?? form.rateLimitPerMin ?? 120,
        allowedIpRanges: form.allowedIpRanges,
        apiKeySetup: setup,
        rateLimitPolicyId: policyId,
        status: "provisioning",
        createdAt: createdAt,
        provisioning: {
          stageIndex: 0,
          failed: false,
          stageMs,
          demoPace: pace,
        },
        monitoringSeed: Math.floor(Math.random() * 1000),
        associatedApiKeyIds: [],
        inferenceMode: form.inferenceMode,
        temperature: form.temperature,
        deploymentScaleIndex: form.deploymentScaleIndex,
        fqdn: form.fqdn,
        servicePort: form.servicePort,
        securityGroupId: form.securityGroupId,
        apiKeyPrincipals: form.apiKeyPrincipals,
        tags: form.tags,
      };

      const policy: DeploymentRateLimitPolicy = {
        id: policyId,
        deploymentId: record.id,
        rules: form.rateLimitRules,
        updatedAt: createdAt,
      };

      const storedActivities = loadActivityLog();
      const activityEntries = [
        createActivityEvent({
          type: "deployment-created",
          title: "Deployment created",
          resourceName: record.displayName ?? record.name,
          resourceId: record.id,
          status: "provisioning",
          href: `/ai-models/deployments/${record.id}/provisioning`,
        }),
      ];

      sync({
        deployments: [record, ...loadDeployments()],
        rateLimitPolicies: [policy, ...loadRateLimitPolicies()],
        activityLog: [...activityEntries, ...storedActivities].slice(0, 100),
      });

      writeJsonStorage(
        `${AI_DEPLOYMENT_STORAGE_KEYS.provisioningPrefix}${deploymentId}`,
        record.provisioning,
      );

      return record;
    },
    [apiKeys, sync],
  );

  const getDeployment = useCallback(
    (id: string) => deployments.find((d) => d.id === id),
    [deployments],
  );

  const getEndpoint = useCallback(
    (id: string) => endpoints.find((e) => e.id === id),
    [endpoints],
  );

  const getEndpointForDeployment = useCallback(
    (deploymentId: string) => endpoints.find((e) => e.deploymentId === deploymentId),
    [endpoints],
  );

  const updateDeployment = useCallback(
    (id: string, patch: Partial<ModelDeploymentRecord>) => {
      const base = resolveDeployments(hydrated, deployments);
      sync({
        deployments: base.map((d) => (d.id === id ? { ...d, ...patch } : d)),
      });
    },
    [deployments, hydrated, sync],
  );

  const updateDeploymentStatus = useCallback(
    (id: string, status: DeploymentStatus) => {
      updateDeployment(id, { status });
    },
    [updateDeployment],
  );

  const deleteDeployment = useCallback(
    (id: string) => {
      sync({
        deployments: deployments.filter((d) => d.id !== id),
        endpoints: endpoints.filter((e) => e.deploymentId !== id),
        rateLimitPolicies: rateLimitPolicies.filter((p) => p.deploymentId !== id),
      });
    },
    [deployments, endpoints, rateLimitPolicies, sync],
  );

  const setProvisioningState = useCallback(
    (id: string, state: DeploymentProvisioningState) => {
      updateDeployment(id, { provisioning: state, status: state.failed ? "failed" : "provisioning" });
    },
    [updateDeployment],
  );

  const finalizeDeploymentSuccess = useCallback(
    (id: string) => {
      const deployment = deployments.find((d) => d.id === id);
      if (!deployment) {
        return;
      }
      if (getEndpointForDeployment(id)) {
        updateDeployment(id, {
          status: "running",
          provisioning: {
            stageIndex: 8,
            failed: false,
            completedAt: new Date().toISOString(),
          },
        });
        return;
      }
      const endpointId = generateEndpointId();
      const url = `https://infer.hyperai-edge.net/v1/deployments/${id}`;
      const endpoint: ModelEndpointRecord = {
        id: endpointId,
        name: deployment.endpointName,
        deploymentId: id,
        modelId: deployment.modelId,
        organizationId: deployment.organizationId,
        projectId: deployment.projectId,
        url,
        visibility: deployment.endpointVisibility,
        authentication: "platform-api-key",
        status: "healthy",
        regionId: deployment.regionId,
        rateLimitPerMin: deployment.rateLimitPerMin,
        createdAt: new Date().toISOString(),
        protocol: "HTTPS REST",
      };
      let nextKeys = apiKeys;
      let keyIds = deployment.associatedApiKeyIds ?? [];
      const setup = deployment.apiKeySetup;
      if (setup?.mode === "generate" && setup.displayName) {
        const created = (() => {
          const demoSecret = `GITEX_sk_${crypto.randomUUID().replace(/-/g, "")}`;
          const record: ApiKeyRecord = {
            id: generateApiKeyId(),
            name: setup.displayName,
            maskedKey: maskKey(demoSecret),
            projectId: deployment.projectId,
            scope: setup.scope ?? "deployment",
            allowedModelIds: [deployment.modelId],
            allowedEndpointIds: [endpointId],
            createdAt: new Date().toISOString(),
            expiresAt: null,
            lastUsedAt: null,
            status: "active",
            description: setup.description,
          };
          return { record, demoSecret };
        })();
        nextKeys = [created.record, ...apiKeys];
        keyIds = [...keyIds, created.record.id];
        void registerModelServicePlaygroundSecret(id, created.demoSecret);
        appendActivity({
          type: "api-key-generated",
          title: "API key generated",
          resourceName: created.record.name,
          resourceId: created.record.id,
          href: "/ai-models/api-keys",
        });
      } else if (setup?.mode === "existing" && setup.existingKeyId) {
        nextKeys = apiKeys.map((k) =>
          k.id === setup.existingKeyId
            ? {
                ...k,
                allowedEndpointIds: Array.from(
                  new Set([...k.allowedEndpointIds, endpointId]),
                ),
                allowedModelIds: Array.from(
                  new Set([...k.allowedModelIds, deployment.modelId]),
                ),
              }
            : k,
        );
        keyIds = [...keyIds, setup.existingKeyId];
      }
      const nextDeployments = deployments.map((d) =>
        d.id === id
          ? {
              ...d,
              status: "running" as const,
              provisioning: {
                stageIndex: 8,
                failed: false,
                completedAt: new Date().toISOString(),
              },
              endpoint: {
                endpointId,
                name: deployment.endpointName,
                url,
              },
              associatedApiKeyIds: keyIds,
            }
          : d,
      );
      sync({
        deployments: nextDeployments,
        endpoints: [endpoint, ...endpoints],
        apiKeys: nextKeys,
      });
      appendActivity({
        type: "deployment-running",
        title: "Deployment running",
        resourceName: deployment.displayName ?? deployment.name,
        resourceId: deployment.id,
        status: "running",
        href: `/ai-models/deployments/${deployment.id}`,
      });
    },
    [
      apiKeys,
      appendActivity,
      deployments,
      endpoints,
      getEndpointForDeployment,
      sync,
      updateDeployment,
    ],
  );

  const createApiKey = useCallback(
    (
      input: Omit<ApiKeyRecord, "id" | "maskedKey" | "createdAt" | "status" | "lastUsedAt">,
    ) => {
      const demoSecret = `GITEX_sk_${crypto.randomUUID().replace(/-/g, "")}`;
      const record: ApiKeyRecord = {
        ...input,
        id: generateApiKeyId(),
        maskedKey: maskKey(demoSecret),
        createdAt: new Date().toISOString(),
        lastUsedAt: null,
        status: "active",
      };
      const next = [record, ...apiKeys];
      sync({ apiKeys: next });
      void registerSecretForDeploymentsUsingApiKey(deployments, record.id, demoSecret);
      return { record, demoSecret };
    },
    [apiKeys, deployments, sync],
  );

  const revokeApiKey = useCallback(
    (id: string) => {
      const next = apiKeys.map((k) =>
        k.id === id ? { ...k, status: "revoked" as const } : k,
      );
      sync({ apiKeys: next });
      appendActivity({
        type: "api-key-revoked",
        title: "API key revoked",
        resourceName: apiKeys.find((k) => k.id === id)?.name ?? id,
        resourceId: id,
        href: "/ai-models/api-keys",
      });
    },
    [apiKeys, appendActivity, sync],
  );

  const rotateApiKey = useCallback(
    (id: string) => {
      const demoSecret = `GITEX_sk_${crypto.randomUUID().replace(/-/g, "")}`;
      const next = apiKeys.map((k) =>
        k.id === id
          ? {
              ...k,
              maskedKey: maskKey(demoSecret),
              createdAt: new Date().toISOString(),
              status: "active" as const,
            }
          : k,
      );
      sync({ apiKeys: next });
      const record = next.find((k) => k.id === id)!;
      void registerSecretForDeploymentsUsingApiKey(deployments, id, demoSecret);
      return { record, demoSecret };
    },
    [apiKeys, deployments, sync],
  );

  const updateBudget = useCallback(
    (patch: Partial<BudgetPolicy>) => {
      sync({ budget: { ...budget, ...patch } });
    },
    [budget, sync],
  );

  const upsertCustomerModel = useCallback(
    (model: CustomerModelRecord) => {
      const exists = customerModels.some((m) => m.id === model.id);
      const next = exists
        ? customerModels.map((m) => (m.id === model.id ? model : m))
        : [model, ...customerModels];
      sync({ customerModels: next });
      appendActivity({
        type: exists ? "model-updated" : "model-added",
        title: exists ? "Model updated" : "Model registered",
        resourceName: model.displayName,
        resourceId: model.id,
        href: `/ai-models/deployments`,
      });
    },
    [appendActivity, customerModels, sync],
  );

  const getCustomerModel = useCallback(
    (id: string) => customerModels.find((m) => m.id === id),
    [customerModels],
  );

  const archiveCustomerModel = useCallback(
    (id: string) => {
      const next = customerModels.map((m) =>
        m.id === id
          ? { ...m, status: "ARCHIVED" as const, updatedAt: new Date().toISOString() }
          : m,
      );
      sync({ customerModels: next });
    },
    [customerModels, sync],
  );

  const getRateLimitPolicy = useCallback(
    (deploymentId: string) =>
      rateLimitPolicies.find((p) => p.deploymentId === deploymentId),
    [rateLimitPolicies],
  );

  const saveRateLimitPolicy = useCallback(
    (policy: DeploymentRateLimitPolicy) => {
      const exists = rateLimitPolicies.some((p) => p.id === policy.id);
      const next = exists
        ? rateLimitPolicies.map((p) => (p.id === policy.id ? policy : p))
        : [policy, ...rateLimitPolicies];
      sync({ rateLimitPolicies: next });
      appendActivity({
        type: "rate-limits-updated",
        title: "Rate limits updated",
        resourceName: policy.deploymentId,
        resourceId: policy.id,
        href: `/ai-models/deployments/${policy.deploymentId}`,
      });
    },
    [appendActivity, rateLimitPolicies, sync],
  );

  const setDashboardWidgetVisibility = useCallback(
    (visibility: DashboardWidgetVisibility) => {
      sync({ dashboardWidgetVisibility: visibility });
    },
    [sync],
  );

  const resetDashboardWidgetVisibility = useCallback(() => {
    sync({ dashboardWidgetVisibility: defaultDashboardVisibility() });
  }, [sync]);

  const deploymentCountForModel = useCallback(
    (modelId: string) => deployments.filter((d) => d.modelId === modelId).length,
    [deployments],
  );

  const appendDeploymentLifecycleEvent = useCallback(
    (
      deploymentId: string,
      partial: Omit<DeploymentLifecycleEvent, "id"> & { id?: string },
    ) => {
      const deployment = resolveDeployments(hydrated, deployments).find(
        (d) => d.id === deploymentId,
      );
      if (!deployment) {
        return;
      }
      const evt: DeploymentLifecycleEvent = {
        id: partial.id ?? `dep-evt-${Date.now().toString(36)}`,
        category: partial.category,
        title: partial.title,
        description: partial.description,
        status: partial.status,
        createdAt: partial.createdAt,
      };
      const lifecycleEvents = [evt, ...(deployment.lifecycleEvents ?? [])].slice(0, 80);
      updateDeployment(deploymentId, { lifecycleEvents });
    },
    [deployments, hydrated, updateDeployment],
  );

  const recordDeploymentSimulatedTest = useCallback(
    (
      deploymentId: string,
      record: Omit<DeploymentSimulatedTestRecord, "id">,
    ) => {
      const deployment = resolveDeployments(hydrated, deployments).find(
        (d) => d.id === deploymentId,
      );
      if (!deployment) {
        return;
      }
      const full: DeploymentSimulatedTestRecord = {
        id: `dep-test-${Date.now().toString(36)}`,
        ...record,
      };
      const simulatedTests = [full, ...(deployment.simulatedTests ?? [])].slice(0, 40);
      const testEvent: DeploymentLifecycleEvent = {
        id: full.id,
        category: "testing",
        title: "Simulated test executed",
        description: `Playground test completed in ${record.latencyMs} ms.`,
        status: record.status === "success" ? "success" : "error",
        createdAt: record.createdAt,
      };
      const lifecycleEvents = [testEvent, ...(deployment.lifecycleEvents ?? [])].slice(0, 80);
      updateDeployment(deploymentId, { simulatedTests, lifecycleEvents });
    },
    [deployments, hydrated, updateDeployment],
  );

  const value = useMemo(
    () => ({
      deployments,
      endpoints,
      apiKeys,
      budget,
      hydrated,
      customerModels,
      activityLog,
      rateLimitPolicies,
      dashboardWidgetVisibility,
      refreshFromStorage,
      createDeployment,
      getDeployment,
      getEndpoint,
      getEndpointForDeployment,
      updateDeployment,
      updateDeploymentStatus,
      deleteDeployment,
      setProvisioningState,
      finalizeDeploymentSuccess,
      createApiKey,
      revokeApiKey,
      rotateApiKey,
      updateBudget,
      upsertCustomerModel,
      getCustomerModel,
      archiveCustomerModel,
      appendActivity,
      getRateLimitPolicy,
      saveRateLimitPolicy,
      setDashboardWidgetVisibility,
      resetDashboardWidgetVisibility,
      deploymentCountForModel,
      appendDeploymentLifecycleEvent,
      recordDeploymentSimulatedTest,
    }),
    [
      activityLog,
      apiKeys,
      appendActivity,
      appendDeploymentLifecycleEvent,
      archiveCustomerModel,
      budget,
      createApiKey,
      createDeployment,
      customerModels,
      dashboardWidgetVisibility,
      deleteDeployment,
      deploymentCountForModel,
      deployments,
      endpoints,
      finalizeDeploymentSuccess,
      getCustomerModel,
      getDeployment,
      getEndpoint,
      getEndpointForDeployment,
      getRateLimitPolicy,
      hydrated,
      recordDeploymentSimulatedTest,
      refreshFromStorage,
      resetDashboardWidgetVisibility,
      revokeApiKey,
      rotateApiKey,
      saveRateLimitPolicy,
      setDashboardWidgetVisibility,
      setProvisioningState,
      updateBudget,
      updateDeployment,
      updateDeploymentStatus,
      upsertCustomerModel,
    ],
  );

  return (
    <AiDeploymentsContext.Provider value={value}>
      {children}
    </AiDeploymentsContext.Provider>
  );
}

export function useAiDeploymentsStore() {
  const ctx = useContext(AiDeploymentsContext);
  if (!ctx) {
    throw new Error("useAiDeploymentsStore must be used within AiDeploymentsProvider");
  }
  return ctx;
}
