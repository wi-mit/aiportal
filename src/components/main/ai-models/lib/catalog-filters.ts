import { getProvider } from "../mock/providers";
import type {
  AiModel,
  CatalogAvailabilityFilter,
  CatalogCategoryFilter,
} from "../mock/types";
import {
  capabilityMatchesCategory,
  matchesAvailabilityFilter,
} from "./model-helpers";

export interface CatalogFilterState {
  search: string;
  providerId: string;
  category: CatalogCategoryFilter;
  availability: CatalogAvailabilityFilter;
}

export function filterCatalogModels(
  models: AiModel[],
  filters: CatalogFilterState,
): AiModel[] {
  const q = filters.search.trim().toLowerCase();
  return models.filter((model) => {
    if (!model.published) {
      return false;
    }
    if (q) {
      const provider = getProvider(model.providerId)?.name.toLowerCase() ?? "";
      const haystack = `${model.name} ${model.id} ${model.description} ${provider}`.toLowerCase();
      if (!haystack.includes(q)) {
        return false;
      }
    }
    if (filters.providerId !== "all" && model.providerId !== filters.providerId) {
      return false;
    }
    if (!capabilityMatchesCategory(model, filters.category)) {
      return false;
    }
    if (!matchesAvailabilityFilter(model, filters.availability)) {
      return false;
    }
    return true;
  });
}

export const defaultCatalogFilters = (): CatalogFilterState => ({
  search: "",
  providerId: "all",
  category: "all",
  availability: "all",
});
