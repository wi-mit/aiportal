"use client";

import EnvironmentCard from "@/components/main/ai-models/notebooks/create/environment-card";
import EnvironmentCatalogSheet from "@/components/main/ai-models/notebooks/create/environment-catalog-sheet";
import NetworkAccessMethodCard from "@/components/main/infrastructure/gpu-instances/shared/network-access-method-card";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CodeIcon, FolderIcon, SearchIcon } from "@/icons";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { useFormContext } from "react-hook-form";
import {
  filterNotebookEnvironments,
  getNotebookEnvironment,
  listMlFeaturedEnvironmentIds,
  listMlTrainingEnvironments,
} from "../../lib/catalog-adapters";
import { ML_BASE_MODELS, ML_CODE_TEMPLATES } from "../../lib/sample-datasets";
import type { MlJobFormValues } from "../../lib/schema";
import MlWizardStepShell from "../ml-wizard-step-shell";

export default function MlJobTrainingEnvironmentStep() {
  const t = useTranslations("mlService.create.wizard.environment");
  const { watch, setValue, register } = useFormContext<MlJobFormValues>();
  const regionId = watch("regionId");
  const environmentId = watch("environmentId");
  const jobType = watch("jobType");
  const codeSourceType = watch("codeSourceType");
  const [query, setQuery] = useState("");
  const [sheetOpen, setSheetOpen] = useState(false);

  const catalog = useMemo(() => listMlTrainingEnvironments(regionId), [regionId]);
  const featuredIds = listMlFeaturedEnvironmentIds();
  const cardsToShow = useMemo(() => {
    if (query.trim()) {
      return filterNotebookEnvironments(catalog, query);
    }
    const featured = featuredIds
      .map((id) => catalog.find((e) => e.id === id))
      .filter(Boolean) as typeof catalog;
    if (environmentId && !featured.some((e) => e.id === environmentId)) {
      const selected = catalog.find((e) => e.id === environmentId);
      if (selected) {
        return [selected, ...featured].slice(0, 4);
      }
    }
    return featured;
  }, [catalog, environmentId, featuredIds, query]);

  const envMeta = environmentId ? getNotebookEnvironment(environmentId) : undefined;

  return (
    <MlWizardStepShell title={t("title")} description={t("subtitle")}>
      <div className="relative max-w-md">
        <SearchIcon className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-gray-400" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("searchPlaceholder")}
          className="h-11 ps-9"
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {cardsToShow.map((env) => (
          <EnvironmentCard
            key={env.id}
            environment={env}
            selected={environmentId === env.id}
            onSelect={() => setValue("environmentId", env.id, { shouldValidate: true })}
          />
        ))}
      </div>

      {!query.trim() && catalog.length > 4 ? (
        <button
          type="button"
          className="text-brand-emphasis text-start text-sm font-medium hover:underline"
          onClick={() => setSheetOpen(true)}
        >
          {t("viewAll")}
        </button>
      ) : null}

      <EnvironmentCatalogSheet
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        environments={catalog}
        selectedId={environmentId}
        onSelect={(id) => setValue("environmentId", id, { shouldValidate: true })}
      />

      {envMeta ? (
        <dl className="app-surface-card grid gap-2 p-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-muted-foreground-xs">{t("imageLabel")}</dt>
            <dd>{envMeta.notebookImageId}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground-xs">{t("pythonLabel")}</dt>
            <dd>{envMeta.pythonVersion ?? "—"}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground-xs">{t("frameworkLabel")}</dt>
            <dd>{envMeta.frameworkVersion ?? envMeta.name}</dd>
          </div>
          {envMeta.cudaVersion ? (
            <div>
              <dt className="text-muted-foreground-xs">{t("cudaLabel")}</dt>
              <dd>{envMeta.cudaVersion}</dd>
            </div>
          ) : null}
        </dl>
      ) : null}

      <Field>
        <FieldLabel>{t("codeSourceLabel")}</FieldLabel>
        <div className="grid gap-2 sm:grid-cols-3">
          {(["template", "git", "upload"] as const).map((type) => (
            <NetworkAccessMethodCard
              key={type}
              selected={codeSourceType === type}
              title={t(`codeSource.${type}`)}
              description={t(`codeSource.${type}Desc`)}
              icon={
                type === "git" ? (
                  <FolderIcon className="size-5" aria-hidden />
                ) : (
                  <CodeIcon className="size-5" aria-hidden />
                )
              }
              onSelect={() => setValue("codeSourceType", type, { shouldValidate: true })}
            />
          ))}
        </div>
      </Field>

      {codeSourceType === "template" ? (
        <Field>
          <FieldLabel>{t("templateLabel")}</FieldLabel>
          <Select
            value={watch("codeTemplateId")}
            onValueChange={(v) => v && setValue("codeTemplateId", v)}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {ML_CODE_TEMPLATES.map((tpl) => (
                <SelectItem key={tpl.id} value={tpl.id}>
                  {tpl.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
      ) : null}

      {codeSourceType === "git" ? (
        <>
          <Field>
            <FieldLabel>{t("gitUrlLabel")}</FieldLabel>
            <Input {...register("gitUrl")} placeholder="https://github.com/org/training-repo" />
          </Field>
          <Field>
            <FieldLabel>{t("gitBranchLabel")}</FieldLabel>
            <Input {...register("gitBranch")} />
          </Field>
          <Field>
            <FieldLabel>{t("entryScriptLabel")}</FieldLabel>
            <Input {...register("entryScript")} />
          </Field>
        </>
      ) : null}

      {codeSourceType === "upload" ? (
        <Field>
          <FieldLabel>{t("uploadLabel")}</FieldLabel>
          <Input type="file" disabled className="opacity-70" />
          <p className="text-muted-foreground-xs text-xs">{t("uploadNote")}</p>
        </Field>
      ) : null}

      <Field>
        <FieldLabel>{t("entryCommandLabel")}</FieldLabel>
        <Input {...register("entryCommand")} />
      </Field>

      {jobType === "fine_tuning" || jobType === "evaluation" ? (
        <Field>
          <FieldLabel>{t("baseModelLabel")}</FieldLabel>
          <Select value={watch("baseModelId")} onValueChange={(v) => v && setValue("baseModelId", v)}>
            <SelectTrigger>
              <SelectValue placeholder={t("baseModelPlaceholder")} />
            </SelectTrigger>
            <SelectContent>
              {ML_BASE_MODELS.map((m) => (
                <SelectItem key={m.id} value={m.id}>
                  {m.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
      ) : null}
    </MlWizardStepShell>
  );
}