"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useTranslations } from "next-intl";
import { useFieldArray, useFormContext } from "react-hook-form";
import type { VcnCreateFormValues } from "../lib/schema";

export default function VcnTagsEditor() {
  const t = useTranslations("network.wizard.dns");
  const { control, register } = useFormContext<VcnCreateFormValues>();
  const { fields, append, remove } = useFieldArray({ control, name: "tags" });

  return (
    <details className="rounded-lg border border-gray-200 p-3 dark:border-gray-800">
      <summary className="cursor-pointer font-medium">{t("tagsLabel")}</summary>
      <div className="mt-3 space-y-2">
        {fields.length === 0 ? (
          <p className="text-muted-foreground-xs">{t("tagsEmpty")}</p>
        ) : null}
        {fields.map((field, index) => (
          <div key={field.id} className="flex flex-wrap gap-2">
            <Input
              placeholder={t("tagNamespacePlaceholder")}
              {...register(`tags.${index}.namespace`)}
            />
            <Input placeholder={t("tagKeyPlaceholder")} {...register(`tags.${index}.key`)} />
            <Input placeholder={t("tagValuePlaceholder")} {...register(`tags.${index}.value`)} />
            <Button type="button" variant="ghost" size="sm" onClick={() => remove(index)}>
              {t("removeTag")}
            </Button>
          </div>
        ))}
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => append({ key: "", value: "" })}
        >
          {t("addTag")}
        </Button>
      </div>
    </details>
  );
}