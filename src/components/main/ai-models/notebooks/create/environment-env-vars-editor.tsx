"use client";

import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ChevronDownIcon, PlusIcon } from "@/icons";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { useFormContext } from "react-hook-form";
import {
  parseEnvVarJson,
  serializeEnvVarJson,
  validateEnvironmentVariables,
  type NotebookEnvVar,
} from "../lib/environment-variables";
import type { NotebookFormValues } from "../lib/schema";

export default function EnvironmentEnvVarsEditor() {
  const t = useTranslations("aiModels.notebooks.wizard.environment.envVars");
  const { watch, setValue } = useFormContext<NotebookFormValues>();
  const vars = watch("environmentVariables") ?? [];
  const [jsonMode, setJsonMode] = useState(false);
  const [jsonDraft, setJsonDraft] = useState("");
  const [jsonError, setJsonError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  const validationError = useMemo(() => validateEnvironmentVariables(vars), [vars]);

  const updateVars = (next: NotebookEnvVar[]) => {
    setValue("environmentVariables", next, { shouldValidate: true, shouldDirty: true });
  };

  const toggleJson = () => {
    if (!jsonMode) {
      setJsonDraft(serializeEnvVarJson(vars));
      setJsonError(null);
      setJsonMode(true);
      return;
    }
    try {
      const parsed = parseEnvVarJson(jsonDraft);
      const error = validateEnvironmentVariables(parsed);
      if (error) {
        setJsonError(t(`errors.${error}`));
        return;
      }
      updateVars(parsed);
      setJsonMode(false);
      setJsonError(null);
    } catch {
      setJsonError(t("errors.invalid_json"));
    }
  };

  return (
    <Collapsible open={open} onOpenChange={setOpen} className="mt-8 rounded-md border border-gray-200 dark:border-gray-800">
      <CollapsibleTrigger className="flex w-full items-center justify-between gap-2 px-4 py-3 text-start">
        <div>
          <p className="font-medium text-gray-900 dark:text-white/90">{t("title")}</p>
          <p className="text-muted-foreground-sm text-sm">{t("description")}</p>
        </div>
        <ChevronDownIcon className={cn("size-4 shrink-0 transition-transform", open && "rotate-180")} />
      </CollapsibleTrigger>
      <CollapsibleContent className="border-t border-gray-100 px-4 py-4 dark:border-gray-800">
        <p className="text-muted-foreground-xs mb-3 text-xs">{t("securityNote")}</p>
        <input type="hidden" name="env-vars-count" value={vars.length} />
        {jsonMode ? (
          <Field data-invalid={Boolean(jsonError)}>
            <FieldLabel>{t("jsonLabel")}</FieldLabel>
            <Textarea
              rows={6}
              value={jsonDraft}
              onChange={(e) => setJsonDraft(e.target.value)}
              className="font-mono text-xs"
            />
            {jsonError ? <p className="mt-1 text-sm text-brand-magenta-600">{jsonError}</p> : null}
          </Field>
        ) : (
          <div className="space-y-3">
            {vars.map((row, index) => (
              <div
                key={`${row.name}-${index}`}
                className="grid gap-2 sm:grid-cols-[1fr_1fr_auto] sm:items-center"
              >
                <Input
                  value={row.name}
                  placeholder={t("namePlaceholder")}
                  onChange={(e) => {
                    const next = [...vars];
                    next[index] = { ...next[index], name: e.target.value };
                    updateVars(next);
                  }}
                />
                <Input
                  value={row.value}
                  placeholder={t("valuePlaceholder")}
                  onChange={(e) => {
                    const next = [...vars];
                    next[index] = { ...next[index], value: e.target.value };
                    updateVars(next);
                  }}
                />
                <Button
                  type="button"
                  variant="brandOutline"
                  size="lg"
                  className="h-11 w-full sm:w-auto"
                  onClick={() => updateVars(vars.filter((_, i) => i !== index))}
                >
                  {t("remove")}
                </Button>
              </div>
            ))}
            <Button
              type="button"
              variant="brandOutline"
              size="sm"
              onClick={() => updateVars([...vars, { name: "", value: "" }])}
            >
              <PlusIcon className="size-4" />
              {t("add")}
            </Button>
          </div>
        )}
        {validationError && !jsonMode ? (
          <p className="mt-2 text-sm text-brand-magenta-600">{t(`errors.${validationError}`)}</p>
        ) : null}
        <div className="mt-3 flex flex-wrap gap-2">
          <Button type="button" variant="brandOutline" size="sm" onClick={toggleJson}>
            {jsonMode ? t("applyJson") : t("editAsJson")}
          </Button>
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}