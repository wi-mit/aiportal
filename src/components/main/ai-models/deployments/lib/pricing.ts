import { getComputePlan } from "../mock/compute-plans";
import type { DeploymentWizardSchema } from "./schema";

export function estimateHourlyCost(values: Pick<
  DeploymentWizardSchema,
  "computePlanId" | "gpuQuantity" | "initialReplicas" | "autoscalingEnabled" | "maxReplicas"
>) {
  const plan = getComputePlan(values.computePlanId);
  if (!plan) {
    return null;
  }
  const replicas = values.autoscalingEnabled
    ? Math.ceil((values.initialReplicas + values.maxReplicas) / 2)
    : values.initialReplicas;
  const hourly = plan.hourlyRateUsd * values.gpuQuantity * replicas;
  return {
    hourly,
    monthly: hourly * 24 * 30,
    illustrative: true,
  };
}
