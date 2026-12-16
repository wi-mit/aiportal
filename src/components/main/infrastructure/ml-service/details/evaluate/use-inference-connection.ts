"use client";

import { useCallback, useEffect, useState } from "react";

export interface InferenceStatusPayload {
  configured: boolean;
  modelId: string | null;
  providerLabel: string | null;
}

export function useInferenceConnection() {
  const [status, setStatus] = useState<InferenceStatusPayload | null>(null);
  const [phase, setPhase] = useState<"connecting" | "idle">("connecting");
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setPhase("connecting");
    setError(null);
    try {
      const response = await fetch("/api/ml-service/inference/status", {
        cache: "no-store",
      });
      if (!response.ok) {
        setStatus({ configured: false, modelId: null, providerLabel: null });
        setError("status_unavailable");
        return;
      }
      const payload = (await response.json()) as InferenceStatusPayload;
      setStatus(payload);
    } catch {
      setStatus({ configured: false, modelId: null, providerLabel: null });
      setError("status_unavailable");
    } finally {
      setPhase("idle");
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { status, phase, error, refresh };
}