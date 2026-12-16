"use client";

import { Input } from "@/components/ui/input";
import { SearchIcon } from "@/icons";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { useFormContext } from "react-hook-form";
import EnvironmentCatalogSheet from "../environment-catalog-sheet";
import EnvironmentCard from "../environment-card";
import EnvironmentEnvVarsEditor from "../environment-env-vars-editor";
import {
  filterNotebookEnvironments,
  listEnvironmentsForProject,
  listPlansForSelection,
} from "../../mock/catalog";
import { NOTEBOOK_WIZARD_FIELD_IDS } from "../notebook-wizard-scroll";
import type { NotebookFormValues } from "../../lib/schema";

const MAIN_CARD_COUNT = 4;

export default function NotebookEnvironmentStep() {
  const t = useTranslations("aiModels.notebooks.wizard.environment");
  const { watch, setValue } = useFormContext<NotebookFormValues>();
  const values = watch();
  const regionId = values.regionId;
  const environmentId = values.environmentId;
  const [query, setQuery] = useState("");
  const [sheetOpen, setSheetOpen] = useState(false);

  const catalog = useMemo(() => listEnvironmentsForProject(regionId), [regionId]);

  const isSearching = query.trim().length > 0;

  const filtered = useMemo(
    () => filterNotebookEnvironments(catalog, query),
    [catalog, query],
  );

  const cardsToShow = useMemo(() => {
    if (isSearching) {
      return filtered;
    }
    const selectedEnv = catalog.find((e) => e.id === environmentId);
    const mainIds = new Set<string>();
    const mainCards: typeof catalog = [];
    if (
      selectedEnv &&
      !catalog.slice(0, MAIN_CARD_COUNT).some((e) => e.id === selectedEnv.id)
    ) {
      mainCards.push(selectedEnv);
      mainIds.add(selectedEnv.id);
    }
    for (const env of catalog) {
      if (mainCards.length >= MAIN_CARD_COUNT) {
        break;
      }
      if (mainIds.has(env.id)) {
        continue;
      }
      mainCards.push(env);
      mainIds.add(env.id);
    }
    return mainCards;
  }, [catalog, environmentId, filtered, isSearching]);

  const showViewMore = !isSearching && catalog.length > MAIN_CARD_COUNT;

  const selectEnvironment = (id: string) => {
    setValue("environmentId", id, { shouldValidate: true });
    const plans = listPlansForSelection(regionId, id, values.computeType);
    if (values.computePlanId && !plans.some((p) => p.id === values.computePlanId)) {
      const fallback = plans.find((p) => p.isPreset) ?? plans[0];
      if (fallback) {
        setValue("computePlanId", fallback.id, { shouldValidate: true });
      }
    }
  };

  return (
    <div className="flex max-w-3xl flex-col gap-4">
      <div>
        <h2 className="font-duco text-lg font-semibold text-gray-900 dark:text-white/90">
          {t("title")}
        </h2>
        <p className="mt-1 text-muted-foreground-sm">{t("subtitle")}</p>
      </div>

      <div className="relative max-w-md">
        <SearchIcon className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-gray-400" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("searchPlaceholder")}
          className="h-11 ps-9"
          aria-label={t("searchPlaceholder")}
        />
      </div>

      {cardsToShow.length === 0 ? (
        <p className="text-muted-foreground-sm text-sm">{t("noResults")}</p>
      ) : (
        <div
          id={NOTEBOOK_WIZARD_FIELD_IDS.environment}
          className="grid gap-3 md:grid-cols-2"
        >
          {cardsToShow.map((env) => (
            <EnvironmentCard
              key={env.id}
              environment={env}
              selected={environmentId === env.id}
              onSelect={() => selectEnvironment(env.id)}
            />
          ))}
        </div>
      )}

      {showViewMore ? (
        <button
          type="button"
          className="text-brand-emphasis w-fit text-sm font-medium hover:underline"
          onClick={() => setSheetOpen(true)}
        >
          {t("viewAll", { count: catalog.length })}
        </button>
      ) : null}

      <EnvironmentCatalogSheet
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        environments={catalog}
        selectedId={environmentId}
        onSelect={selectEnvironment}
      />

      <EnvironmentEnvVarsEditor />
    </div>
  );
}