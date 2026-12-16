import type { DemoEvaluationResult } from "./evaluation-types";

const STORAGE_KEY = "ml-service:demo-eval-history:v1";
const STORAGE_EVENT = "ml-service-demo-eval-history";

function readAll(): Record<string, DemoEvaluationResult[]> {
  if (typeof window === "undefined") {
    return {};
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {};
    }
    const parsed = JSON.parse(raw) as Record<string, DemoEvaluationResult[]>;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function writeAll(data: Record<string, DemoEvaluationResult[]>) {
  if (typeof window === "undefined") {
    return;
  }
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  window.dispatchEvent(new Event(STORAGE_EVENT));
}

export function readDemoEvaluationHistory(jobId: string): DemoEvaluationResult[] {
  const all = readAll();
  return all[jobId] ?? [];
}

export function appendDemoEvaluationHistory(
  jobId: string,
  entry: DemoEvaluationResult,
): DemoEvaluationResult[] {
  const all = readAll();
  const prev = all[jobId] ?? [];
  const next = [entry, ...prev].slice(0, 25);
  all[jobId] = next;
  writeAll(all);
  return next;
}

export function clearDemoEvaluationHistory(jobId: string): void {
  const all = readAll();
  delete all[jobId];
  writeAll(all);
}

export function subscribeDemoEvaluationHistory(onChange: () => void): () => void {
  if (typeof window === "undefined") {
    return () => undefined;
  }
  const handler = () => onChange();
  window.addEventListener(STORAGE_EVENT, handler);
  return () => window.removeEventListener(STORAGE_EVENT, handler);
}