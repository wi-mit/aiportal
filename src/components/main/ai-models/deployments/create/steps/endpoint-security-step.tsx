"use client";

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import { useEffect } from "react";
import { useFormContext } from "react-hook-form";
import { slugFromDisplayName } from "../../../lib/customer-model-adapters";
import { useAiDeploymentsStore } from "../../hooks/use-ai-deployments-store";
import type { DeploymentWizardSchema } from "../../lib/schema";

const API_KEY_MODES = ["generate", "existing", "later"] as const;

export default function EndpointSecurityStep() {
  const t = useTranslations("aiModels.deployments.wizard.endpoint");
  const { register, watch, setValue } = useFormContext<DeploymentWizardSchema>();
  const { apiKeys } = useAiDeploymentsStore();
  const deploymentName = watch("deploymentName");
  const endpointDisplayName = watch("endpointDisplayName");
  const apiKeyMode = watch("apiKeyMode");
  const activeKeys = apiKeys.filter((k) => k.status === "active");

  useEffect(() => {
    if (endpointDisplayName) {
      const base = slugFromDisplayName(endpointDisplayName);
      setValue("endpointName", base ? `${base}-api` : "", { shouldDirty: true });
    } else if (deploymentName && !watch("endpointName")) {
      setValue("endpointName", `${deploymentName}-api`, { shouldDirty: true });
    }
  }, [deploymentName, endpointDisplayName, setValue, watch]);

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field className="min-w-0">
          <FieldLabel>{t("endpointDisplayName")}</FieldLabel>
          <Input {...register("endpointDisplayName")} placeholder={t("endpointDisplayNamePlaceholder")} />
        </Field>
        <Field className="min-w-0">
          <FieldLabel>{t("endpointName")}</FieldLabel>
          <Input {...register("endpointName")} />
        </Field>
      </div>

      <Field className="min-w-0 sm:max-w-sm">
        <FieldLabel>{t("visibility")}</FieldLabel>
        <Select
          value={watch("endpointVisibility")}
          onValueChange={(v) =>
            v &&
            setValue("endpointVisibility", v as "private" | "authenticated-public", {
              shouldValidate: true,
            })
          }
        >
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="private">{t("private")}</SelectItem>
            <SelectItem value="authenticated-public">{t("authenticatedPublic")}</SelectItem>
          </SelectContent>
        </Select>
      </Field>

      <div>
        <p className="mb-2 text-sm font-medium text-gray-800 dark:text-white/90">
          {t("apiKeyModeTitle")}
        </p>
        <div className="grid gap-3 sm:grid-cols-3">
          {API_KEY_MODES.map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setValue("apiKeyMode", mode, { shouldValidate: true })}
              className={cn(
                "rounded-md border p-4 text-start text-sm transition-colors",
                apiKeyMode === mode
                  ? "border-brand-500 bg-brand-50/50 dark:border-brand-400 dark:bg-brand-500/10"
                  : "border-gray-200 bg-white hover:border-brand-300 dark:border-gray-700 dark:bg-white/3",
              )}
            >
              <p className="font-semibold text-brand-emphasis">
                {t(`apiKeyModes.${mode}.title`)}
              </p>
              <p className="mt-1 text-muted-foreground-xs">
                {t(`apiKeyModes.${mode}.description`)}
              </p>
            </button>
          ))}
        </div>
      </div>

      {apiKeyMode === "generate" ? (
        <Field className="min-w-0 sm:max-w-md">
          <FieldLabel>{t("apiKeyDisplayName")}</FieldLabel>
          <Input {...register("apiKeyDisplayName")} />
        </Field>
      ) : null}

      {apiKeyMode === "existing" ? (
        <Field className="min-w-0 sm:max-w-md">
          <FieldLabel>{t("apiKeyExisting")}</FieldLabel>
          <Select
            value={watch("apiKeyExistingId")}
            onValueChange={(v) => v && setValue("apiKeyExistingId", v, { shouldValidate: true })}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder={t("apiKeyExistingPlaceholder")} />
            </SelectTrigger>
            <SelectContent>
              {activeKeys.map((key) => (
                <SelectItem key={key.id} value={key.id}>
                  {key.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
      ) : null}

      <div className="rounded-md border border-gray-200 bg-gray-50 p-4 text-sm dark:border-gray-700 dark:bg-gray-900/40">
        <p>{t("securitySummary")}</p>
        <ul className="mt-2 list-disc ps-5 text-gray-600 dark:text-gray-300">
          <li>{t("tls")}</li>
          <li>{t("apiKeyAuth")}</li>
          <li>{t("orgScope")}</li>
        </ul>
      </div>

      <Collapsible>
        <CollapsibleTrigger className="text-sm font-medium text-brand-emphasis">
          {t("advancedNetworking")}
        </CollapsibleTrigger>
        <CollapsibleContent className="mt-3 space-y-3">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field className="min-w-0">
              <FieldLabel>{t("customDomain")}</FieldLabel>
              <Input {...register("customDomain")} placeholder="models.example.com" />
            </Field>
            <Field className="min-w-0">
              <FieldLabel>{t("allowedIps")}</FieldLabel>
              <Input {...register("allowedIpRanges")} placeholder="203.0.113.0/24" />
            </Field>
          </div>
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}