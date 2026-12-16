import {
  AI_MODEL_CATALOG,
  AIPORTAL_MAAS_DEPLOY_MODELS,
  getModelById as getPlatformModelById,
} from "../mock/catalog";
import type { AiModel } from "../mock/types";
import type { CustomerModelRecord } from "./customer-model-types";
import { customerModelToAiModel } from "./customer-model-adapters";

let customerModelsGetter: () => CustomerModelRecord[] = () => [];

export function registerCustomerModelsGetter(getter: () => CustomerModelRecord[]) {
  customerModelsGetter = getter;
}

export function listPlatformModels(): AiModel[] {
  return AI_MODEL_CATALOG;
}

export function listCustomerModels(): CustomerModelRecord[] {
  return customerModelsGetter();
}

export function getCustomerModelById(id: string): CustomerModelRecord | undefined {
  return customerModelsGetter().find((m) => m.id === id);
}

export function getModelById(id: string): AiModel | undefined {
  const platform = getPlatformModelById(id);
  if (platform) {
    return platform;
  }
  const customer = getCustomerModelById(id);
  if (customer && customer.status === "READY") {
    return customerModelToAiModel(customer);
  }
  return undefined;
}

export function listDeployableModels(): AiModel[] {
  const platform = AIPORTAL_MAAS_DEPLOY_MODELS.filter(
    (m) => m.dedicatedDeploymentSupported && m.availabilityStatus !== "temporarily-unavailable",
  );
  const customer = customerModelsGetter()
    .filter((m) => m.status === "READY")
    .map(customerModelToAiModel);
  return [...platform, ...customer];
}

export function isCustomerOwnedModelId(id: string): boolean {
  return Boolean(getCustomerModelById(id));
}