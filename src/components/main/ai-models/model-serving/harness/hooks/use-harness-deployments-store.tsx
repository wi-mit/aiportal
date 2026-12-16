"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { buildHarnessConfigJson } from "@/components/main/paas-journeys/lib/build-harness-config-json";
import type { CodingStrategy, HarnessId } from "@/components/main/paas-journeys/mock/harness-catalog";
import type { AccessPrincipal } from "@/components/main/paas-journeys/lib/principal-picker-types";
import {
  readJsonStorage,
  writeJsonStorage,
} from "@/components/main/infrastructure/gpu-instances/lib/storage";
import {
  type ProvisioningDemoPace,
  resolveProvisioningStageMs,
} from "@/lib/provisioning-demo-timing";
import { SEED_HARNESS_DEPLOYMENTS } from "../mock/seed";
import { HARNESS_PROVISIONING_STAGES } from "../mock/types";
import type {
  HarnessAuthMode,
  HarnessDeploymentModel,
  HarnessDeploymentRecord,
  HarnessDeploymentStatus,
  HarnessLifecycleEvent,
  HarnessProvisioningState,
  HarnessSimulatedTestRecord,
} from "../mock/types";
import { migrateHarnessDeploymentsList } from "../lib/migrate-harness-persistence";
import {
  HARNESS_STORAGE_EVENT,
  HARNESS_STORAGE_KEYS,
  readHarnessDeployments,
  writeHarnessDeployments,
} from "../lib/storage";
import {
  generateAdminPassword,
  harnessMonthlyChargeAed,
  isHarnessBundledVoiceModel,
  type ProfilingScheduleMode,
} from "../lib/harness-models";

export interface CreateHarnessDeploymentInput {
  name: string;
  workspaceId: string;
  compartmentLabel: string;
  harnessId: HarnessId;
  models: HarnessDeploymentModel[];
  strategy?: CodingStrategy;
  authMode: HarnessAuthMode;
  fqdn?: string;
  port: number;
  securityGroupId?: string;
  vcnId?: string;
  subnetId?: string;
  tags?: string[];
  apiKeyPrincipals?: AccessPrincipal[];
  profileSessionCount: number;
  profilingMode?: ProfilingScheduleMode;
  profilingScheduledAt?: string;
  provisioningPace?: ProvisioningDemoPace;
}

interface HarnessDeploymentsContextValue {
  deployments: HarnessDeploymentRecord[];
  hydrated: boolean;
  refreshFromStorage: () => void;
  getDeployment: (id: string) => HarnessDeploymentRecord | undefined;
  createDeployment: (input: CreateHarnessDeploymentInput) => HarnessDeploymentRecord;
  deleteDeployment: (id: string) => void;
  setDeploymentProvisioningState: (id: string, state: HarnessProvisioningState) => void;
  updateDeploymentRecord: (
    id: string,
    patch: Partial<Pick<HarnessDeploymentRecord, "status" | "provisioning">>,
  ) => void;
  resetLocalPassword: (id: string) => string;
  appendHarnessLifecycleEvent: (
    id: string,
    event: Omit<HarnessLifecycleEvent, "id"> & { id?: string },
  ) => void;
  recordHarnessSimulatedTest: (
    id: string,
    record: Omit<HarnessSimulatedTestRecord, "id">,
  ) => void;
  setHarnessStatus: (id: string, status: HarnessDeploymentStatus) => void;
}

const HarnessDeploymentsContext = createContext<HarnessDeploymentsContextValue | null>(
  null,
);

const SLA_ORDER = ["best-effort", "1min", "30s", "15s", "10s", "5s", "2s"];

function rekeyHarnessProvisioningStorage(idMap: Map<string, string>) {
  if (typeof window === "undefined" || idMap.size === 0) {
    return;
  }
  for (const [oldId, newId] of idMap) {
    const oldKey = `${HARNESS_STORAGE_KEYS.provisioningPrefix}${oldId}`;
    const newKey = `${HARNESS_STORAGE_KEYS.provisioningPrefix}${newId}`;
    const payload = readJsonStorage<unknown | null>(oldKey, null);
    if (payload != null) {
      writeJsonStorage(newKey, payload);
      window.localStorage.removeItem(oldKey);
    }
  }
}

function loadHarnessDeploymentsFromStorage(): HarnessDeploymentRecord[] {
  const stored = readHarnessDeployments<HarnessDeploymentRecord[] | null>(null);
  const base = stored?.length ? stored : SEED_HARNESS_DEPLOYMENTS;
  const { records, changed, idMap } = migrateHarnessDeploymentsList(base);
  if (changed && stored?.length) {
    rekeyHarnessProvisioningStorage(idMap);
    writeHarnessDeployments(records);
  }
  return records;
}

export function HarnessDeploymentsProvider({ children }: { children: ReactNode }) {
  const [deployments, setDeployments] = useState<HarnessDeploymentRecord[]>(
    SEED_HARNESS_DEPLOYMENTS,
  );
  const [hydrated, setHydrated] = useState(false);
  const stateRef = useRef(deployments);

  const refreshFromStorage = useCallback(() => {
    setDeployments(loadHarnessDeploymentsFromStorage());
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refreshFromStorage();
    setHydrated(true);
    const handler = () => refreshFromStorage();
    window.addEventListener(HARNESS_STORAGE_EVENT, handler);
    return () => window.removeEventListener(HARNESS_STORAGE_EVENT, handler);
  }, [refreshFromStorage]);

  useEffect(() => {
    stateRef.current = deployments;
  }, [deployments]);

  const update = useCallback(
    (fn: (prev: HarnessDeploymentRecord[]) => HarnessDeploymentRecord[]) => {
      const next = fn(stateRef.current);
      stateRef.current = next;
      setDeployments(next);
      writeHarnessDeployments(next);
    },
    [],
  );

  const getDeployment = useCallback(
    (id: string) => stateRef.current.find((d) => d.id === id),
    [],
  );

  const setDeploymentProvisioningState = useCallback(
    (id: string, state: HarnessProvisioningState) => {
      update((prev) =>
        prev.map((d) => (d.id === id ? { ...d, provisioning: state } : d)),
      );
    },
    [update],
  );

  const updateDeploymentRecord = useCallback(
    (
      id: string,
      patch: Partial<Pick<HarnessDeploymentRecord, "status" | "provisioning">>,
    ) => {
      update((prev) =>
        prev.map((d) => (d.id === id ? { ...d, ...patch } : d)),
      );
    },
    [update],
  );

  const createDeployment = useCallback(
    (input: CreateHarnessDeploymentInput) => {
      const id = `har-dep-${Date.now().toString(36)}`;
      const host = input.fqdn?.trim() || `${input.name}.aiportal.local`;
      const path =
        input.harnessId === "voice-internet"
          ? "/v1/voice"
          : input.harnessId === "ai-coding"
            ? "/v1/code"
            : "/v1/chat";
      const slaBased = input.models.some((m) => m.sla !== "best-effort");
      const profilingMode = slaBased ? (input.profilingMode ?? "now") : undefined;

      let status: HarnessDeploymentStatus;
      let provisioning: HarnessProvisioningState | undefined;

      if (profilingMode === "queue") {
        status = "queued";
      } else if (profilingMode === "schedule") {
        status = "scheduled";
      } else {
        status = "provisioning";
        const pace = input.provisioningPace ?? "standard";
        const startedAt = new Date().toISOString();
        provisioning = {
          stageIndex: 0,
          failed: false,
          startedAt,
          stageMs: resolveProvisioningStageMs(pace, HARNESS_PROVISIONING_STAGES.length),
          demoPace: pace,
        };
        writeJsonStorage(`${HARNESS_STORAGE_KEYS.provisioningPrefix}${id}`, provisioning);
      }

      const sla = input.models.reduce(
        (top, m) => (SLA_ORDER.indexOf(m.sla) > SLA_ORDER.indexOf(top) ? m.sla : top),
        "best-effort",
      );
      const configJson = buildHarnessConfigJson({
        endpointName: input.name,
        compartmentId: input.workspaceId,
        harnessId: input.harnessId,
        modelIds: input.models.map((m) => m.modelId),
        models: input.models,
        strategy: input.strategy,
        authMode: input.authMode,
        fqdn: host,
        port: input.port,
        securityGroupId: input.securityGroupId,
        vcnId: input.vcnId,
        subnetId: input.subnetId,
        tags: input.tags,
        apiKeyPrincipals: input.apiKeyPrincipals,
        profileSessionCount: input.profileSessionCount,
        profiling: profilingMode
          ? { mode: profilingMode, scheduledAt: input.profilingScheduledAt }
          : undefined,
      });
      const chatModelCount = input.models.filter(
        (m) => !isHarnessBundledVoiceModel(m.modelId),
      ).length;
      const record: HarnessDeploymentRecord = {
        id,
        name: input.name,
        compartmentLabel: input.compartmentLabel,
        workspaceId: input.workspaceId,
        harnessId: input.harnessId,
        modelIds: input.models.map((m) => m.modelId),
        models: input.models,
        strategy: input.strategy,
        sla,
        authMode: input.authMode,
        fqdn: host,
        port: input.port,
        securityGroupId: input.securityGroupId,
        vcnId: input.vcnId,
        subnetId: input.subnetId,
        apiKeyPrincipals: input.apiKeyPrincipals,
        tags: input.tags,
        profileSessionCount: input.profileSessionCount,
        profilingMode,
        profilingScheduledAt: input.profilingScheduledAt,
        endpointUrl: `https://${host}:${input.port}${path}`,
        status,
        provisioning,
        createdAt: new Date().toISOString(),
        configJson,
        monthlyChargeAed: harnessMonthlyChargeAed(input.harnessId, chatModelCount),
      };
      update((prev) => [
        record,
        ...prev.map((d) =>
          profilingMode === "now" && d.status === "running"
            ? { ...d, status: "stopped" as const }
            : d,
        ),
      ]);
      return record;
    },
    [update],
  );

  const deleteDeployment = useCallback(
    (id: string) => update((prev) => prev.filter((d) => d.id !== id)),
    [update],
  );

  const resetLocalPassword = useCallback(
    (id: string) => {
      const password = generateAdminPassword();
      const at = new Date().toISOString();
      update((prev) => prev.map((d) => (d.id === id ? { ...d, localPasswordResetAt: at } : d)));
      return password;
    },
    [update],
  );

  const appendHarnessLifecycleEvent = useCallback(
    (
      id: string,
      partial: Omit<HarnessLifecycleEvent, "id"> & { id?: string },
    ) => {
      update((prev) =>
        prev.map((d) => {
          if (d.id !== id) {
            return d;
          }
          const evt: HarnessLifecycleEvent = {
            id: partial.id ?? `har-evt-${Date.now().toString(36)}`,
            category: partial.category,
            title: partial.title,
            description: partial.description,
            status: partial.status,
            createdAt: partial.createdAt,
          };
          return {
            ...d,
            lifecycleEvents: [evt, ...(d.lifecycleEvents ?? [])].slice(0, 80),
          };
        }),
      );
    },
    [update],
  );

  const recordHarnessSimulatedTest = useCallback(
    (id: string, record: Omit<HarnessSimulatedTestRecord, "id">) => {
      update((prev) =>
        prev.map((d) => {
          if (d.id !== id) {
            return d;
          }
          const full: HarnessSimulatedTestRecord = {
            id: `har-test-${Date.now().toString(36)}`,
            ...record,
          };
          const testEvent: HarnessLifecycleEvent = {
            id: full.id,
            category: "testing",
            title: "Playground test completed",
            description: `Simulated harness test (${record.latencyMs} ms).`,
            status: record.status === "success" ? "success" : "error",
            createdAt: record.createdAt,
          };
          return {
            ...d,
            simulatedTests: [full, ...(d.simulatedTests ?? [])].slice(0, 40),
            lifecycleEvents: [testEvent, ...(d.lifecycleEvents ?? [])].slice(0, 80),
          };
        }),
      );
    },
    [update],
  );

  const setHarnessStatus = useCallback(
    (id: string, status: HarnessDeploymentStatus) => {
      update((prev) =>
        prev.map((d) => {
          if (d.id !== id) {
            return d;
          }
          return { ...d, status };
        }),
      );
    },
    [update],
  );

  const value = useMemo(
    () => ({
      deployments,
      hydrated,
      refreshFromStorage,
      getDeployment,
      createDeployment,
      deleteDeployment,
      setDeploymentProvisioningState,
      updateDeploymentRecord,
      resetLocalPassword,
      appendHarnessLifecycleEvent,
      recordHarnessSimulatedTest,
      setHarnessStatus,
    }),
    [
      appendHarnessLifecycleEvent,
      createDeployment,
      deleteDeployment,
      deployments,
      getDeployment,
      hydrated,
      recordHarnessSimulatedTest,
      refreshFromStorage,
      resetLocalPassword,
      setDeploymentProvisioningState,
      setHarnessStatus,
      updateDeploymentRecord,
    ],
  );

  return (
    <HarnessDeploymentsContext.Provider value={value}>
      {children}
    </HarnessDeploymentsContext.Provider>
  );
}

export function useHarnessDeploymentsStore() {
  const ctx = useContext(HarnessDeploymentsContext);
  if (!ctx) {
    throw new Error("useHarnessDeploymentsStore requires HarnessDeploymentsProvider");
  }
  return ctx;
}