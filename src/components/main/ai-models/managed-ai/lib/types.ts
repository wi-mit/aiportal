export type RunStatus = "none" | "queued" | "running" | "succeeded" | "failed";
export type SlaVerdict = "pass" | "fail";
export type EndpointStatus = "running" | "provisioning" | "decommissioned";

export interface LifecycleStage {
  status: RunStatus;
  runId?: string;
  lastActivity?: string;
}

export interface DeploymentStage extends LifecycleStage {
  url?: string;
}

export interface ProfilingStage extends LifecycleStage {
  verdict?: SlaVerdict;
  profilingRunId?: string;
}

export interface ManagedAiScenario {
  id: string;
  name: string;
  kind: "native" | "alternate";
  description: string;
  ingestion: LifecycleStage;
  deployment: DeploymentStage;
  profiling: ProfilingStage;
}

export interface ManagedAiWorkload {
  id: string;
  repositoryId: string;
  templateKey: string;
  name: string;
  description: string;
  version: string;
  versions: string[];
  createdAt: string;
  updatedAt: string;
  valid: boolean;
  wdfPath: string;
  /** Editable part of the WDF (tags live here). The locked part is derived. */
  wdfEditable: string;
  scenarios: ManagedAiScenario[];
}

export interface ManagedAiRepository {
  id: string;
  name: string;
  url: string;
  branch: string;
  path: string;
  compartmentId: string;
  hasToken: boolean;
  commit: string;
  scannedAt: string;
  workloadIds: string[];
}

export interface ManagedAiEndpoint {
  id: string;
  name: string;
  workloadId: string;
  workloadName: string;
  scenarioId: string;
  scenarioName: string;
  compartmentId: string;
  status: EndpointStatus;
  endpointUrl: string;
  interactions: number;
  createdAt: string;
  updatedAt?: string;
  lastActivityAt?: string;
}

export interface ManagedAiActivityEvent {
  id: string;
  endpointId: string;
  workloadId: string;
  type:
    | "deployment_created"
    | "test_submitted"
    | "test_succeeded"
    | "test_failed"
    | "endpoint_decommissioned";
  message: string;
  createdAt: string;
}

export interface ManagedAiLiveSessionTurn {
  id: string;
  turn: number;
  question: string;
  answer: string;
  time: string;
  trace: string;
}

export interface ManagedAiLiveSession {
  id: string;
  startedAt: string;
  endedAt: string;
  endpointId: string;
  turns: ManagedAiLiveSessionTurn[];
}

export interface ManagedAiProfilingRun {
  id: string;
  workloadId: string;
  scenarioId: string;
  workloadName: string;
  scenarioName: string;
  startedAt: string;
  finishedAt: string;
  verdict: SlaVerdict;
  totalRequests: number;
  concurrency: number;
}

export interface ReportDataset {
  id: string;
  records: number;
  artifacts: number;
  createdAt: string;
  updatedFromOptimize?: boolean;
}

export type DataSourceStatus = "connected" | "syncing" | "disconnected";

export interface ManagedAiDataSource {
  id: string;
  repositoryId: string;
  name: string;
  kind: "postgres" | "objectStorage" | "vectorDb" | "restApi" | "webSearch";
  dsdfPath: string;
  status: DataSourceStatus;
  usedBy: string[];
}

export interface ManagedAiState {
  repositories: ManagedAiRepository[];
  workloads: ManagedAiWorkload[];
  dataSources: ManagedAiDataSource[];
  endpoints: ManagedAiEndpoint[];
  profilingRuns: ManagedAiProfilingRun[];
  selectedDatasets: Record<string, string>;
  extraDatasets: Record<string, ReportDataset[]>;
  /** Playground-captured sessions merged into workload reports (no secrets). */
  liveReportSessions: Record<string, ManagedAiLiveSession[]>;
  activityEvents: ManagedAiActivityEvent[];
}
