"use client";

import {
  readJsonStorage,
  writeJsonStorage,
} from "@/components/main/infrastructure/gpu-instances/lib/storage";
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
import { hexId, randomHex } from "../lib/deterministic";
import { pickProfilingVerdict } from "../lib/profiling-details";
import { repositoryIdFromUrl, scanRepository, type ScanInput } from "../lib/scan";
import { migrateManagedAiState } from "../lib/migrate-managed-ai-persistence";
import { MANAGED_AI_STAGE_DURATIONS } from "../lib/stage-timing";
import { buildSeedState } from "../lib/seed";
import type {
  ManagedAiActivityEvent,
  ManagedAiEndpoint,
  ManagedAiProfilingRun,
  ManagedAiRepository,
  ManagedAiScenario,
  ManagedAiState,
  ManagedAiWorkload,
} from "../lib/types";

const STATE_KEY = "managed-ai:v3:state";

const DURATION = MANAGED_AI_STAGE_DURATIONS;

export interface CommitResult {
  sha: string;
  branch: string;
}

interface ManagedAiContextValue extends ManagedAiState {
  hydrated: boolean;
  getRepository: (id: string) => ManagedAiRepository | undefined;
  getWorkload: (id: string) => ManagedAiWorkload | undefined;
  getProfilingRun: (id: string) => ManagedAiProfilingRun | undefined;
  scanRepository: (input: ScanInput) => Promise<{
    repository: ManagedAiRepository;
    count: number;
    workloads: { name: string; version: string }[];
    dataSourceCount: number;
  }>;
  rescanRepository: (repositoryId: string) => Promise<void>;
  startIngestion: (workloadId: string, scenarioId: string) => void;
  startProfiling: (workloadId: string, scenarioId: string) => void;
  startDeployment: (workloadId: string, scenarioId: string) => void;
  removeRepository: (repositoryId: string) => void;
  selectWorkloadVersion: (workloadId: string, version: string) => void;
  /** Simulates one unidirectional API call to the endpoint (the billing unit). */
  recordInteraction: (endpointId: string) => void;
  getEndpoint: (id: string) => ManagedAiEndpoint | undefined;
  recordPlaygroundInteraction: (input: {
    endpointId: string;
    sessionId: string;
    prompt: string;
    answer: string;
    requestId: string;
    success: boolean;
    durationMs: number;
  }) => void;
  saveWdf: (workloadId: string, editable: string) => CommitResult | null;
  applyDataset: (workloadId: string, datasetId: string) => void;
  addProfileDataset: (workloadId: string, records: number) => void;
}

const ManagedAiContext = createContext<ManagedAiContextValue | null>(null);

function nowIso(): string {
  return new Date().toISOString();
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/** In-flight runs cannot survive a reload, so settle them to a sensible state. */
function normalizePersisted(state: ManagedAiState): ManagedAiState {
  return {
    ...state,
    liveReportSessions: state.liveReportSessions ?? {},
    activityEvents: state.activityEvents ?? [],
    workloads: state.workloads.map((workload) => ({
      ...workload,
      scenarios: workload.scenarios.map<ManagedAiScenario>((scenario) => ({
        ...scenario,
        ingestion:
          scenario.ingestion.status === "running" || scenario.ingestion.status === "queued"
            ? { ...scenario.ingestion, status: "succeeded" }
            : scenario.ingestion,
        deployment:
          scenario.deployment.status === "running" || scenario.deployment.status === "queued"
            ? { status: "none" }
            : scenario.deployment,
        profiling:
          scenario.profiling.status === "running" || scenario.profiling.status === "queued"
            ? { status: "none" }
            : scenario.profiling,
      })),
    })),
  };
}

function patchScenario(
  state: ManagedAiState,
  workloadId: string,
  scenarioId: string,
  patch: (scenario: ManagedAiScenario) => ManagedAiScenario,
): ManagedAiState {
  return {
    ...state,
    workloads: state.workloads.map((workload) =>
      workload.id === workloadId
        ? {
            ...workload,
            scenarios: workload.scenarios.map((scenario) =>
              scenario.id === scenarioId ? patch(scenario) : scenario,
            ),
          }
        : workload,
    ),
  };
}

export function ManagedAiProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ManagedAiState>(() => ({
    repositories: [],
    workloads: [],
    dataSources: [],
    endpoints: [],
    profilingRuns: [],
    selectedDatasets: {},
    extraDatasets: {},
    liveReportSessions: {},
    activityEvents: [],
  }));
  const [hydrated, setHydrated] = useState(false);
  const stateRef = useRef(state);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  const hydrate = useCallback(() => {
    const stored = readJsonStorage<ManagedAiState | null>(STATE_KEY, null);
    if (!stored) {
      setState(buildSeedState());
      setHydrated(true);
      return;
    }
    const { state: migrated, changed } = migrateManagedAiState(stored);
    const normalized = normalizePersisted(migrated);
    setState(normalized);
    if (changed) {
      writeJsonStorage(STATE_KEY, normalized);
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    // localStorage is only available on the client; hydrate after mount to avoid SSR mismatch.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    if (hydrated) {
      writeJsonStorage(STATE_KEY, state);
    }
  }, [hydrated, state]);

  const getRepository = useCallback(
    (id: string) => state.repositories.find((repository) => repository.id === id),
    [state.repositories],
  );
  const getWorkload = useCallback(
    (id: string) => state.workloads.find((workload) => workload.id === id),
    [state.workloads],
  );
  const getProfilingRun = useCallback(
    (id: string) => state.profilingRuns.find((run) => run.id === id),
    [state.profilingRuns],
  );
  const getEndpoint = useCallback(
    (id: string) => state.endpoints.find((endpoint) => endpoint.id === id),
    [state.endpoints],
  );

  const runScan = useCallback(async (input: ScanInput) => {
    await new Promise((resolve) => setTimeout(resolve, DURATION.scan));
    const repositoryId = repositoryIdFromUrl(input.repositoryUrl);
    const existing = stateRef.current.workloads.filter((w) => w.repositoryId === repositoryId);
    const result = scanRepository(input, { existingWorkloads: existing });
    setState((prev) => ({
      ...prev,
      repositories: [
        result.repository,
        ...prev.repositories.filter((repository) => repository.id !== repositoryId),
      ],
      workloads: [
        ...result.workloads,
        ...prev.workloads.filter((workload) => workload.repositoryId !== repositoryId),
      ],
      dataSources: [
        ...result.dataSources,
        ...prev.dataSources.filter((source) => source.repositoryId !== repositoryId),
      ],
    }));
    return {
      repository: result.repository,
      count: result.workloads.length,
      workloads: result.workloads.map((workload) => ({
        name: workload.name,
        version: workload.version,
      })),
      dataSourceCount: result.dataSources.length,
    };
  }, []);

  const rescanRepository = useCallback(
    async (repositoryId: string) => {
      const repository = stateRef.current.repositories.find((item) => item.id === repositoryId);
      if (!repository) {
        return;
      }
      await runScan({
        repositoryUrl: repository.url,
        branch: repository.branch,
        path: repository.path,
        compartmentId: repository.compartmentId,
        token: repository.hasToken ? "stored" : undefined,
      });
    },
    [runScan],
  );

  const startIngestion = useCallback((workloadId: string, scenarioId: string) => {
    const runId = `run-${randomHex(12)}`;
    setState((prev) =>
      patchScenario(prev, workloadId, scenarioId, (scenario) => ({
        ...scenario,
        ingestion: { status: "running", runId, lastActivity: nowIso() },
      })),
    );
    setTimeout(() => {
      setState((prev) =>
        patchScenario(prev, workloadId, scenarioId, (scenario) =>
          scenario.ingestion.runId === runId
            ? {
                ...scenario,
                ingestion: { status: "succeeded", runId, lastActivity: nowIso() },
              }
            : scenario,
        ),
      );
    }, DURATION.ingestion);
  }, []);

  const startProfiling = useCallback((workloadId: string, scenarioId: string) => {
    const current = stateRef.current;
    const workload = current.workloads.find((w) => w.id === workloadId);
    const scenario = workload?.scenarios.find((s) => s.id === scenarioId);
    if (!workload || !scenario || scenario.ingestion.status !== "succeeded") {
      return;
    }
    const runId = `run-${randomHex(12)}`;
    const startedAt = nowIso();

    // Profiling needs the hosts, so every deployed endpoint is decommissioned first.
    setState((prev) => ({
      ...prev,
      endpoints: prev.endpoints.map((endpoint) => ({ ...endpoint, status: "decommissioned" })),
      workloads: prev.workloads.map((w) => ({
        ...w,
        scenarios: w.scenarios.map((s) =>
          s.deployment.status === "succeeded" ? { ...s, deployment: { status: "none" } } : s,
        ),
      })),
    }));
    setState((prev) =>
      patchScenario(prev, workloadId, scenarioId, (s) => ({
        ...s,
        profiling: { status: "queued", runId, lastActivity: startedAt },
      })),
    );

    setTimeout(() => {
      setState((prev) =>
        patchScenario(prev, workloadId, scenarioId, (s) =>
          s.profiling.runId === runId
            ? { ...s, profiling: { status: "running", runId, lastActivity: nowIso() } }
            : s,
        ),
      );
    }, DURATION.queue);

    setTimeout(() => {
      const verdict = pickProfilingVerdict(workload.templateKey);
      const finishedAt = nowIso();
      setState((prev) => {
        const record: ManagedAiProfilingRun = {
          id: runId,
          workloadId,
          scenarioId,
          workloadName: workload.name,
          scenarioName: scenario.name,
          startedAt,
          finishedAt,
          verdict,
          totalRequests: verdict === "fail" ? 70 : 50,
          concurrency: verdict === "fail" ? 1 : 6,
        };
        const next = patchScenario(prev, workloadId, scenarioId, (s) =>
          s.profiling.runId === runId
            ? {
                ...s,
                profiling: {
                  status: "succeeded",
                  runId,
                  lastActivity: finishedAt,
                  verdict,
                  profilingRunId: runId,
                },
              }
            : s,
        );
        return { ...next, profilingRuns: [record, ...next.profilingRuns] };
      });
    }, DURATION.queue + DURATION.profiling);
  }, []);

  const startDeployment = useCallback((workloadId: string, scenarioId: string) => {
    const current = stateRef.current;
    const workload = current.workloads.find((w) => w.id === workloadId);
    const scenario = workload?.scenarios.find((s) => s.id === scenarioId);
    const repository = current.repositories.find((r) => r.id === workload?.repositoryId);
    if (
      !workload ||
      !scenario ||
      !repository ||
      scenario.profiling.status !== "succeeded" ||
      scenario.profiling.verdict !== "pass"
    ) {
      return;
    }
    const runId = `run-${randomHex(12)}`;
    const endpointName = slugify(`${workload.name}-${scenario.name}`);
    const url = `https://${slugify(workload.name)}-service.managed.gitex.aiportal.local/v1/interact`;

    setState((prev) =>
      patchScenario(prev, workloadId, scenarioId, (s) => ({
        ...s,
        deployment: { status: "running", runId, lastActivity: nowIso() },
      })),
    );
    setTimeout(() => {
      const createdAt = nowIso();
      setState((prev) => {
        const endpoint: ManagedAiEndpoint = {
          id: `mai-ep-${randomHex(8)}`,
          name: endpointName,
          workloadId,
          workloadName: workload.name,
          scenarioId,
          scenarioName: scenario.name,
          compartmentId: repository.compartmentId,
          status: "running",
          endpointUrl: url,
          interactions: 0,
          createdAt,
          updatedAt: createdAt,
          lastActivityAt: createdAt,
        };
        const deployEvent: ManagedAiActivityEvent = {
          id: `mai-act-${randomHex(8)}`,
          endpointId: endpoint.id,
          workloadId,
          type: "deployment_created",
          message: `Endpoint ${endpointName} is running.`,
          createdAt,
        };
        const next = patchScenario(prev, workloadId, scenarioId, (s) =>
          s.deployment.runId === runId
            ? { ...s, deployment: { status: "succeeded", runId, lastActivity: createdAt, url } }
            : s,
        );
        return {
          ...next,
          endpoints: [
            endpoint,
            ...next.endpoints.filter((item) => item.scenarioId !== scenarioId),
          ],
          activityEvents: [deployEvent, ...next.activityEvents],
        };
      });
    }, DURATION.deployment);
  }, []);

  const saveWdf = useCallback((workloadId: string, editable: string): CommitResult | null => {
    const workload = stateRef.current.workloads.find((w) => w.id === workloadId);
    const repository = stateRef.current.repositories.find((r) => r.id === workload?.repositoryId);
    if (!workload || !repository) {
      return null;
    }
    const sha = randomHex(7);
    const updatedAt = nowIso();
    setState((prev) => ({
      ...prev,
      workloads: prev.workloads.map((w) =>
        w.id === workloadId ? { ...w, wdfEditable: editable, updatedAt } : w,
      ),
      repositories: prev.repositories.map((r) =>
        r.id === repository.id ? { ...r, commit: sha } : r,
      ),
    }));
    return { sha, branch: repository.branch };
  }, []);

  const removeRepository = useCallback((repositoryId: string) => {
    setState((prev) => {
      const workloadIds = new Set(
        prev.workloads.filter((w) => w.repositoryId === repositoryId).map((w) => w.id),
      );
      return {
        ...prev,
        repositories: prev.repositories.filter((r) => r.id !== repositoryId),
        workloads: prev.workloads.filter((w) => !workloadIds.has(w.id)),
        dataSources: prev.dataSources.filter((d) => d.repositoryId !== repositoryId),
        endpoints: prev.endpoints.filter((e) => !workloadIds.has(e.workloadId)),
        profilingRuns: prev.profilingRuns.filter((r) => !workloadIds.has(r.workloadId)),
      };
    });
  }, []);

  const selectWorkloadVersion = useCallback((workloadId: string, version: string) => {
    setState((prev) => ({
      ...prev,
      workloads: prev.workloads.map((w) =>
        w.id === workloadId && w.versions.includes(version) ? { ...w, version } : w,
      ),
    }));
  }, []);

  const recordInteraction = useCallback((endpointId: string) => {
    const stamp = nowIso();
    setState((prev) => ({
      ...prev,
      endpoints: prev.endpoints.map((e) =>
        e.id === endpointId && e.status === "running"
          ? {
              ...e,
              interactions: e.interactions + 1,
              lastActivityAt: stamp,
              updatedAt: stamp,
            }
          : e,
      ),
    }));
  }, []);

  const recordPlaygroundInteraction = useCallback(
    (input: {
      endpointId: string;
      sessionId: string;
      prompt: string;
      answer: string;
      requestId: string;
      success: boolean;
      durationMs: number;
    }) => {
      const stamp = nowIso();
      setState((prev) => {
        const endpoint = prev.endpoints.find((item) => item.id === input.endpointId);
        if (!endpoint) {
          return prev;
        }
        const workloadId = endpoint.workloadId;
        const sessions = [...(prev.liveReportSessions[workloadId] ?? [])];
        let session = sessions.find((item) => item.id === input.sessionId);
        if (!session) {
          session = {
            id: input.sessionId,
            startedAt: stamp,
            endedAt: stamp,
            endpointId: input.endpointId,
            turns: [],
          };
          sessions.unshift(session);
        }
        const turnNumber = session.turns.length + 1;
        session = {
          ...session,
          endedAt: stamp,
          turns: [
            ...session.turns,
            {
              id: `${input.sessionId}-${turnNumber}`,
              turn: turnNumber,
              question: input.prompt,
              answer: input.answer,
              time: stamp,
              trace: hexId(`${input.requestId}-${turnNumber}`, 32),
            },
          ],
        };
        const nextSessions = [session, ...sessions.filter((item) => item.id !== input.sessionId)];

        const events: ManagedAiActivityEvent[] = [
          {
            id: `mai-act-${randomHex(8)}`,
            endpointId: input.endpointId,
            workloadId,
            type: "test_submitted",
            message: "Playground test submitted.",
            createdAt: stamp,
          },
          {
            id: `mai-act-${randomHex(8)}`,
            endpointId: input.endpointId,
            workloadId,
            type: input.success ? "test_succeeded" : "test_failed",
            message: input.success
              ? `Response received in ${input.durationMs} ms.`
              : "Playground test failed.",
            createdAt: stamp,
          },
        ];

        return {
          ...prev,
          endpoints: prev.endpoints.map((e) =>
            e.id === input.endpointId && input.success
              ? {
                  ...e,
                  interactions: e.interactions + 1,
                  lastActivityAt: stamp,
                  updatedAt: stamp,
                }
              : e,
          ),
          liveReportSessions: {
            ...prev.liveReportSessions,
            [workloadId]: nextSessions,
          },
          activityEvents: [...events, ...prev.activityEvents],
        };
      });
    },
    [],
  );

  const applyDataset = useCallback((workloadId: string, datasetId: string) => {
    setState((prev) => ({
      ...prev,
      selectedDatasets: { ...prev.selectedDatasets, [workloadId]: datasetId },
    }));
  }, []);

  const addProfileDataset = useCallback((workloadId: string, records: number) => {
    const id = `ds-${randomHex(12)}`;
    setState((prev) => ({
      ...prev,
      extraDatasets: {
        ...prev.extraDatasets,
        [workloadId]: [
          { id, records, artifacts: 1, createdAt: nowIso(), updatedFromOptimize: true },
          ...(prev.extraDatasets[workloadId] ?? []),
        ],
      },
      selectedDatasets: { ...prev.selectedDatasets, [workloadId]: id },
    }));
  }, []);

  const value = useMemo<ManagedAiContextValue>(
    () => ({
      ...state,
      hydrated,
      getRepository,
      getWorkload,
      getProfilingRun,
      getEndpoint,
      scanRepository: runScan,
      rescanRepository,
      startIngestion,
      startProfiling,
      startDeployment,
      removeRepository,
      selectWorkloadVersion,
      recordInteraction,
      recordPlaygroundInteraction,
      saveWdf,
      applyDataset,
      addProfileDataset,
    }),
    [
      addProfileDataset,
      applyDataset,
      getEndpoint,
      getProfilingRun,
      getRepository,
      getWorkload,
      hydrated,
      recordInteraction,
      recordPlaygroundInteraction,
      removeRepository,
      rescanRepository,
      runScan,
      saveWdf,
      selectWorkloadVersion,
      startDeployment,
      startIngestion,
      startProfiling,
      state,
    ],
  );

  return <ManagedAiContext.Provider value={value}>{children}</ManagedAiContext.Provider>;
}

export function useManagedAiStore() {
  const ctx = useContext(ManagedAiContext);
  if (!ctx) {
    throw new Error("useManagedAiStore requires ManagedAiProvider");
  }
  return ctx;
}
