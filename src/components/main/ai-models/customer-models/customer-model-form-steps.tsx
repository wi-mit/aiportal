"use client";

import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useTranslations } from "next-intl";
import { useEffect } from "react";
import { useFormContext } from "react-hook-form";
import { slugFromDisplayName } from "../lib/customer-model-adapters";
import type { CustomerModelWizardSchema } from "../lib/customer-model-schema";

const CAPABILITY_OPTIONS = [
  "chat",
  "text-generation",
  "image-generation",
  "vision",
  "embeddings",
] as const;

const MODALITY_OPTIONS = ["text", "image", "audio"] as const;

export function CustomerModelIdentityStep() {
  const t = useTranslations("aiModels.myModels.wizard.identity");
  const { register, setValue, watch } = useFormContext<CustomerModelWizardSchema>();
  const displayName = watch("displayName");

  useEffect(() => {
    if (displayName && !watch("identifier")) {
      setValue("identifier", slugFromDisplayName(displayName), { shouldDirty: true });
    }
  }, [displayName, setValue, watch]);

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field className="min-w-0">
          <FieldLabel>{t("displayName")}</FieldLabel>
          <Input {...register("displayName")} placeholder={t("displayNamePlaceholder")} />
        </Field>
        <Field className="min-w-0">
          <FieldLabel>{t("identifier")}</FieldLabel>
          <Input {...register("identifier")} placeholder="my-fine-tuned-model" />
        </Field>
      </div>
      <Field className="min-w-0">
        <FieldLabel>{t("category")}</FieldLabel>
        <Input {...register("category")} />
      </Field>
      <Field className="min-w-0">
        <FieldLabel>{t("description")}</FieldLabel>
        <Textarea {...register("description")} rows={3} />
      </Field>
    </div>
  );
}

export function CustomerModelSourceStep() {
  const t = useTranslations("aiModels.myModels.wizard.source");
  const { register, setValue, watch } = useFormContext<CustomerModelWizardSchema>();

  return (
    <div className="space-y-4">
      <Field className="min-w-0 sm:max-w-sm">
        <FieldLabel>{t("sourceType")}</FieldLabel>
        <Select
          value={watch("sourceType")}
          onValueChange={(v) =>
            v && setValue("sourceType", v as CustomerModelWizardSchema["sourceType"], {
              shouldValidate: true,
            })
          }
        >
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="huggingface">{t("huggingface")}</SelectItem>
            <SelectItem value="ngc">{t("ngc")}</SelectItem>
            <SelectItem value="storage">{t("storage")}</SelectItem>
          </SelectContent>
        </Select>
      </Field>
      <Field className="min-w-0">
        <FieldLabel>{t("sourceReference")}</FieldLabel>
        <Input {...register("sourceReference")} placeholder="org/model-name" />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field className="min-w-0">
          <FieldLabel>{t("revision")}</FieldLabel>
          <Input {...register("revision")} />
        </Field>
        <Field className="min-w-0">
          <FieldLabel>{t("visibility")}</FieldLabel>
          <Select
            value={watch("visibility")}
            onValueChange={(v) =>
              v && setValue("visibility", v as CustomerModelWizardSchema["visibility"], {
                shouldValidate: true,
              })
            }
          >
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="organization-private">{t("private")}</SelectItem>
              <SelectItem value="organization-shared">{t("shared")}</SelectItem>
            </SelectContent>
          </Select>
        </Field>
      </div>
    </div>
  );
}

export function CustomerModelCapabilitiesStep() {
  const t = useTranslations("aiModels.myModels.wizard.capabilities");
  const { setValue, watch, register } = useFormContext<CustomerModelWizardSchema>();
  const capabilities = watch("capabilities");
  const inputModalities = watch("inputModalities");
  const outputModalities = watch("outputModalities");

  function toggleInList(
    key: "capabilities" | "inputModalities" | "outputModalities",
    value: string,
    checked: boolean,
  ) {
    const current = watch(key);
    const next = checked
      ? [...current, value]
      : current.filter((item) => item !== value);
    setValue(key, next, { shouldValidate: true });
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="mb-2 text-sm font-medium text-gray-800 dark:text-white/90">
          {t("capabilitiesLabel")}
        </p>
        <div className="flex flex-wrap gap-3">
          {CAPABILITY_OPTIONS.map((cap) => (
            <label key={cap} className="flex items-center gap-2 text-sm">
              <Checkbox
                checked={capabilities.includes(cap)}
                onCheckedChange={(v) => toggleInList("capabilities", cap, Boolean(v))}
              />
              <Badge variant="light" color="gray" size="sm">
                {t(`capability.${cap}`)}
              </Badge>
            </label>
          ))}
        </div>
      </div>
      <div>
        <p className="mb-2 text-sm font-medium text-gray-800 dark:text-white/90">
          {t("inputsLabel")}
        </p>
        <div className="flex flex-wrap gap-3">
          {MODALITY_OPTIONS.map((mod) => (
            <label key={mod} className="flex items-center gap-2 text-sm">
              <Checkbox
                checked={inputModalities.includes(mod)}
                onCheckedChange={(v) => toggleInList("inputModalities", mod, Boolean(v))}
              />
              {t(`modality.${mod}`)}
            </label>
          ))}
        </div>
      </div>
      <div>
        <p className="mb-2 text-sm font-medium text-gray-800 dark:text-white/90">
          {t("outputsLabel")}
        </p>
        <div className="flex flex-wrap gap-3">
          {MODALITY_OPTIONS.map((mod) => (
            <label key={mod} className="flex items-center gap-2 text-sm">
              <Checkbox
                checked={outputModalities.includes(mod)}
                onCheckedChange={(v) => toggleInList("outputModalities", mod, Boolean(v))}
              />
              {t(`modality.${mod}`)}
            </label>
          ))}
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field className="min-w-0">
          <FieldLabel>{t("contextWindow")}</FieldLabel>
          <Input type="number" {...register("contextWindow", { valueAsNumber: true })} />
        </Field>
        <Field className="min-w-0">
          <FieldLabel>{t("maxOutputTokens")}</FieldLabel>
          <Input type="number" {...register("maxOutputTokens", { valueAsNumber: true })} />
        </Field>
      </div>
    </div>
  );
}