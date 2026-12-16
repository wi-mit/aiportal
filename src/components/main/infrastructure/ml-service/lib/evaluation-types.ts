export type MlEvaluationTask =
  | "image-classification"
  | "text-classification"
  | "fraud-detection"
  | "text-generation"
  | "dataset-evaluation"
  | "unsupported";

export interface MlModelArtifactRef {
  id: string;
  name: string;
  type: string;
}

export interface DemoEvaluationClassScore {
  label: string;
  probability: number;
}

export interface ImageClassificationFixtureInput {
  fileName: string;
  assetPath: string;
  sourceLabel: string;
  description: string;
}

export interface TextClassificationFixtureInput {
  text: string;
  chipLabel: string;
}

export interface FraudDetectionFixtureInput {
  transactionId: string;
  amount: string;
  type: string;
  region: string;
  pattern: string;
}

export interface LlmGenerationFixtureInput {
  prompt: string;
  baseModelResponse: string;
  fineTunedResponse: string;
}

export interface DemoEvaluationSample {
  id: string;
  task: MlEvaluationTask;
  title: string;
  expectedLabel?: string;
  predictedLabel: string;
  confidence: number;
  classScores?: DemoEvaluationClassScore[];
  isMatch: boolean;
  simulatedDurationMs: number;
  compatibleDatasetIds: string[];
  compatibleTemplateIds?: string[];
  compatibleArtifactIdSuffix?: string;
  input:
    | ImageClassificationFixtureInput
    | TextClassificationFixtureInput
    | FraudDetectionFixtureInput
    | LlmGenerationFixtureInput;
  fraudRiskPercent?: number;
  fraudRiskCategory?: "low" | "medium" | "high";
  fraudExplanation?: string;
}

export interface DemoEvaluationResult {
  id: string;
  sampleId: string;
  sampleTitle: string;
  artifactId: string;
  artifactName: string;
  task: MlEvaluationTask;
  predictedLabel?: string;
  expectedLabel?: string;
  confidence?: number;
  classScores?: DemoEvaluationClassScore[];
  isMatch?: boolean;
  fraudRiskPercent?: number;
  fraudRiskCategory?: "low" | "medium" | "high";
  fraudExplanation?: string;
  llmPrompt?: string;
  baseModelResponse?: string;
  fineTunedResponse?: string;
  simulatedDurationMs: number;
  source: "demo-fixture";
  evaluatedAt: string;
}

export interface DatasetEvaluationReportFixture {
  datasetId: string;
  sampleCount: number;
  accuracy: number;
  precision: number;
  recall: number;
  f1: number;
  evaluationDatasetLabel: string;
  confusionMatrix?: {
    labels: string[];
    rows: number[][];
  };
}

export type EvaluateAvailability =
  | { kind: "ready"; task: MlEvaluationTask; artifact: MlModelArtifactRef }
  | { kind: "ready_dataset_only"; task: "dataset-evaluation"; artifact: MlModelArtifactRef | null }
  | { kind: "pending"; reason: "queued" | "preparing" }
  | { kind: "running" }
  | { kind: "failed"; hasArtifact: boolean; artifact: MlModelArtifactRef | null }
  | { kind: "stopped_without_artifact" }
  | { kind: "stopped_with_artifact"; task: MlEvaluationTask; artifact: MlModelArtifactRef }
  | { kind: "no_artifact" }
  | { kind: "unsupported" };