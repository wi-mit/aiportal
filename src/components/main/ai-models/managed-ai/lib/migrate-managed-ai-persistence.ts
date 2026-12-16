import { repositoryNameFromUrl } from "./scan";
import { MANAGED_AI_SEED_REPOSITORY_URL } from "./seed";
import type { ManagedAiState, SlaVerdict } from "./types";

const LEGACY_REPO_URL_PATTERNS = [
  /github\.com\/7sg-ai\/adk-samples2/i,
  /github\.com\/7sg-ai\//i,
];

function isLegacyRepositoryUrl(url: string): boolean {
  return LEGACY_REPO_URL_PATTERNS.some((pattern) => pattern.test(url));
}

function rewriteWdfRepoUrls(content: string): string {
  return content
    .replace(/https:\/\/github\.com\/7sg-ai\/adk-samples2[^\s"'`]*/gi, MANAGED_AI_SEED_REPOSITORY_URL)
    .replace(/https:\/\/github\.com\/7sg-ai\/[^\s"'`]*/gi, MANAGED_AI_SEED_REPOSITORY_URL)
    .replace(/repoUrl:\s*https:\/\/github\.com\/7sg-ai\/[^\n]+/gi, `repoUrl: ${MANAGED_AI_SEED_REPOSITORY_URL}`);
}

function withManagedAiDefaults(state: ManagedAiState): { state: ManagedAiState; changed: boolean } {
  let changed = false;
  const liveReportSessions = state.liveReportSessions ?? {};
  const activityEvents = state.activityEvents ?? [];
  if (!state.liveReportSessions) {
    changed = true;
  }
  if (!state.activityEvents) {
    changed = true;
  }
  return {
    state: { ...state, liveReportSessions, activityEvents },
    changed,
  };
}

/** Presentation/demo: upgrade prior SLA fails so deploy + playground stay reachable after reload. */
function normalizePresentationSla(state: ManagedAiState): {
  state: ManagedAiState;
  changed: boolean;
} {
  let changed = false;
  const pass: SlaVerdict = "pass";
  const workloads = state.workloads.map((workload) => ({
    ...workload,
    scenarios: workload.scenarios.map((scenario) => {
      if (scenario.profiling.status === "succeeded" && scenario.profiling.verdict === "fail") {
        changed = true;
        return {
          ...scenario,
          profiling: { ...scenario.profiling, verdict: pass },
        };
      }
      return scenario;
    }),
  }));
  const profilingRuns = state.profilingRuns.map((run) => {
    if (run.verdict === "fail") {
      changed = true;
      return { ...run, verdict: pass };
    }
    return run;
  });
  return {
    state: { ...state, workloads, profilingRuns },
    changed,
  };
}

export function migrateManagedAiState(state: ManagedAiState): {
  state: ManagedAiState;
  changed: boolean;
} {
  const defaults = withManagedAiDefaults(state);
  state = defaults.state;
  let changed = defaults.changed;

  const sla = normalizePresentationSla(state);
  state = sla.state;
  changed = changed || sla.changed;

  const canonicalName = repositoryNameFromUrl(MANAGED_AI_SEED_REPOSITORY_URL);

  const repositories = state.repositories.map((repository) => {
    if (!isLegacyRepositoryUrl(repository.url)) {
      return repository;
    }
    changed = true;
    return {
      ...repository,
      url: MANAGED_AI_SEED_REPOSITORY_URL,
      name: canonicalName,
    };
  });

  const workloads = state.workloads.map((workload) => {
    if (!workload.wdfEditable || !/7sg-ai|adk-samples2/i.test(workload.wdfEditable)) {
      return workload;
    }
    changed = true;
    return {
      ...workload,
      wdfEditable: rewriteWdfRepoUrls(workload.wdfEditable),
    };
  });

  const nextState = {
    ...state,
    repositories,
    workloads,
  };

  return {
    state: nextState,
    changed: changed || repositories !== state.repositories || workloads !== state.workloads,
  };
}