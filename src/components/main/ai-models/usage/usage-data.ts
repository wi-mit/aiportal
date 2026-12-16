import type { ModelDeploymentRecord } from "../deployments/mock/types";

export function buildUsageSeries(
  deployments: ModelDeploymentRecord[],
  range: "7d" | "30d",
) {
  const points = range === "7d" ? 7 : 30;
  const seed = deployments.reduce((s, d) => s + (d.monitoringSeed ?? 1), 0);
  const requests: number[] = [];
  const tokens: number[] = [];
  const categories: string[] = [];

  for (let i = 0; i < points; i++) {
    categories.push(range === "7d" ? `D${i + 1}` : `${i + 1}`);
    requests.push(180 + seed + i * 12 + (i % 3) * 20);
    tokens.push(4200 + seed * 5 + i * 350);
  }

  return { requests, tokens, categories };
}
