import type { CustomerSupportCategory } from "@/lib/ml-inference/support-categories";

export type InferenceConnectionStatus =
  | "not_connected"
  | "connecting"
  | "ready"
  | "processing"
  | "completed"
  | "failed";

export type InferenceModelSource = "trained_artifact" | "external_provider";

export type InferenceRunStatus = "completed" | "failed";

export interface TextClassificationInferenceResult {
  kind: "text-classification";
  requestId: string;
  predictedCategory: CustomerSupportCategory | string;
  explanation?: string;
  expectedCategory?: CustomerSupportCategory | string;
  modelId: string;
  modelSource: InferenceModelSource;
  artifactName: string;
  responseTimeMs: number;
  status: InferenceRunStatus;
  errorMessage?: string;
  usage?: { inputTokens: number; outputTokens: number; totalTokens: number };
  raw?: { category: string; explanation?: string };
  inputPreview: string;
  exampleId?: string;
  evaluatedAt: string;
}

export interface InferenceHistoryRow {
  id: string;
  evaluatedAt: string;
  inputPreview: string;
  predictedCategory?: string;
  responseTimeMs?: number;
  status: InferenceRunStatus;
  result: TextClassificationInferenceResult;
}