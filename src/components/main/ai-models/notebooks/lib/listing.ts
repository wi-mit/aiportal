import { getNotebookEnvironment } from "../mock/catalog";
import type { NotebookRecord, NotebookStatus } from "../mock/types";
import { notebookGpusAssigned } from "./records";

export interface NotebookListFilters {
  search: string;
  status: NotebookStatus | "all";
  environment: string;
  region: string;
  computeType: "all" | "cpu" | "gpu";
}

export function filterNotebooks(
  notebooks: NotebookRecord[],
  filters: NotebookListFilters,
) {
  const query = filters.search.trim().toLowerCase();
  return notebooks.filter((item) => {
    if (item.status === "deleting") {
      return false;
    }
    if (query) {
      const haystack = `${item.technicalName} ${item.displayName ?? ""} ${item.id}`.toLowerCase();
      if (!haystack.includes(query)) {
        return false;
      }
    }
    if (filters.status !== "all" && item.status !== filters.status) {
      return false;
    }
    if (filters.environment !== "all" && item.environmentId !== filters.environment) {
      return false;
    }
    if (filters.region !== "all" && item.regionId !== filters.region) {
      return false;
    }
    if (filters.computeType !== "all" && item.computeType !== filters.computeType) {
      return false;
    }
    return true;
  });
}

export function computeNotebookStats(notebooks: NotebookRecord[]) {
  const active = notebooks.filter((n) => n.status !== "deleting");
  const provisioning = active.filter((n) => n.status === "provisioning").length;
  const failed = active.filter((n) => n.status === "failed").length;
  return {
    total: active.length,
    running: active.filter((n) => n.status === "running").length,
    stopped: active.filter((n) => n.status === "stopped").length,
    gpusAssigned: active.reduce((sum, n) => sum + notebookGpusAssigned(n), 0),
    provisioning,
    failed,
  };
}

export function environmentLabel(record: NotebookRecord) {
  return getNotebookEnvironment(record.environmentId)?.name ?? record.environmentId;
}

export type NotebookListingSortKey = "notebook" | "environment" | "region" | "status" | "created";

export function sortNotebooks(
  rows: NotebookRecord[],
  sortKey: NotebookListingSortKey,
  sortDir: "asc" | "desc",
): NotebookRecord[] {
  const factor = sortDir === "asc" ? 1 : -1;
  const sorted = [...rows].sort((a, b) => {
    const cmp = (() => {
      switch (sortKey) {
        case "notebook": {
          const aName = (a.displayName ?? a.technicalName).toLowerCase();
          const bName = (b.displayName ?? b.technicalName).toLowerCase();
          return aName.localeCompare(bName);
        }
        case "environment":
          return environmentLabel(a).localeCompare(environmentLabel(b));
        case "region":
          return (a.regionId ?? "").localeCompare(b.regionId ?? "");
        case "status":
          return a.status.localeCompare(b.status);
        case "created":
          return (
            new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
          );
        default:
          return 0;
      }
    })();
    if (cmp !== 0) {
      return cmp * factor;
    }
    return a.id.localeCompare(b.id);
  });
  return sorted;
}