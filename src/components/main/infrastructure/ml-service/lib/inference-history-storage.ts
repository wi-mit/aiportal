import type { InferenceHistoryRow } from "./inference-types";

const MAX_ROWS = 20;
const STORAGE_PREFIX = "ml-inference-history:";

function storageKey(jobId: string) {
  return `${STORAGE_PREFIX}${jobId}`;
}

export function readInferenceHistory(jobId: string): InferenceHistoryRow[] {
  if (typeof window === "undefined") {
    return [];
  }
  try {
    const raw = sessionStorage.getItem(storageKey(jobId));
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw) as InferenceHistoryRow[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function appendInferenceHistory(
  jobId: string,
  row: InferenceHistoryRow,
): InferenceHistoryRow[] {
  const prev = readInferenceHistory(jobId);
  const next = [row, ...prev].slice(0, MAX_ROWS);
  sessionStorage.setItem(storageKey(jobId), JSON.stringify(next));
  window.dispatchEvent(new CustomEvent("ml-inference-history", { detail: { jobId } }));
  return next;
}

export function clearInferenceHistory(jobId: string): void {
  sessionStorage.removeItem(storageKey(jobId));
  window.dispatchEvent(new CustomEvent("ml-inference-history", { detail: { jobId } }));
}

export function subscribeInferenceHistory(jobId: string, listener: () => void): () => void {
  const handler = (event: Event) => {
    const detail = (event as CustomEvent<{ jobId: string }>).detail;
    if (detail?.jobId === jobId) {
      listener();
    }
  };
  window.addEventListener("ml-inference-history", handler);
  return () => window.removeEventListener("ml-inference-history", handler);
}