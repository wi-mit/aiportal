const STORAGE_KEY = "gpu-instances:notify-offerings";

export function readGpuNotifyOfferings(): Set<string> {
  if (typeof window === "undefined") {
    return new Set();
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return new Set();
    }
    const parsed = JSON.parse(raw) as string[];
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch {
    return new Set();
  }
}

export function setGpuNotifyOffering(offeringId: string, enabled: boolean): void {
  if (typeof window === "undefined") {
    return;
  }
  const next = readGpuNotifyOfferings();
  if (enabled) {
    next.add(offeringId);
  } else {
    next.delete(offeringId);
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify([...next]));
}