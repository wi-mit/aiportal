/** Deployment scale slider positions (doc §5.2 allows up to 16). */
export interface DeploymentScalePreset {
  index: number;
  label: string;
  maxTokens: number;
  contextWindow: number;
  inputPerMillion: number;
  cachedInputPerMillion: number;
  outputPerMillion: number;
}

export const DEPLOYMENT_SCALE_PRESETS: DeploymentScalePreset[] = [
  { index: 0, label: "XS", maxTokens: 2048, contextWindow: 8192, inputPerMillion: 0.12, cachedInputPerMillion: 0.04, outputPerMillion: 0.36 },
  { index: 1, label: "S", maxTokens: 4096, contextWindow: 16384, inputPerMillion: 0.18, cachedInputPerMillion: 0.06, outputPerMillion: 0.52 },
  { index: 2, label: "M", maxTokens: 8192, contextWindow: 32768, inputPerMillion: 0.28, cachedInputPerMillion: 0.09, outputPerMillion: 0.78 },
  { index: 3, label: "M+", maxTokens: 12288, contextWindow: 49152, inputPerMillion: 0.38, cachedInputPerMillion: 0.12, outputPerMillion: 1.05 },
  { index: 4, label: "L", maxTokens: 16384, contextWindow: 65536, inputPerMillion: 0.52, cachedInputPerMillion: 0.16, outputPerMillion: 1.42 },
  { index: 5, label: "L+", maxTokens: 24576, contextWindow: 98304, inputPerMillion: 0.68, cachedInputPerMillion: 0.21, outputPerMillion: 1.88 },
  { index: 6, label: "XL", maxTokens: 32768, contextWindow: 131072, inputPerMillion: 0.92, cachedInputPerMillion: 0.28, outputPerMillion: 2.45 },
  { index: 7, label: "XXL", maxTokens: 49152, contextWindow: 196608, inputPerMillion: 1.25, cachedInputPerMillion: 0.38, outputPerMillion: 3.2 },
  { index: 8, label: "2XL", maxTokens: 65536, contextWindow: 262144, inputPerMillion: 1.6, cachedInputPerMillion: 0.48, outputPerMillion: 4.1 },
  { index: 9, label: "2XL+", maxTokens: 81920, contextWindow: 327680, inputPerMillion: 1.95, cachedInputPerMillion: 0.58, outputPerMillion: 5.0 },
  { index: 10, label: "3XL", maxTokens: 98304, contextWindow: 393216, inputPerMillion: 2.35, cachedInputPerMillion: 0.7, outputPerMillion: 6.05 },
  { index: 11, label: "3XL+", maxTokens: 114688, contextWindow: 458752, inputPerMillion: 2.8, cachedInputPerMillion: 0.84, outputPerMillion: 7.2 },
  { index: 12, label: "4XL", maxTokens: 131072, contextWindow: 524288, inputPerMillion: 3.3, cachedInputPerMillion: 0.99, outputPerMillion: 8.5 },
  { index: 13, label: "4XL+", maxTokens: 163840, contextWindow: 655360, inputPerMillion: 3.9, cachedInputPerMillion: 1.17, outputPerMillion: 10.0 },
  { index: 14, label: "5XL", maxTokens: 196608, contextWindow: 786432, inputPerMillion: 4.6, cachedInputPerMillion: 1.38, outputPerMillion: 11.8 },
  { index: 15, label: "Max", maxTokens: 262144, contextWindow: 1048576, inputPerMillion: 5.5, cachedInputPerMillion: 1.65, outputPerMillion: 14.0 },
];

export function getDeploymentScalePreset(index: number): DeploymentScalePreset {
  return (
    DEPLOYMENT_SCALE_PRESETS.find((p) => p.index === index) ??
    DEPLOYMENT_SCALE_PRESETS[2]!
  );
}