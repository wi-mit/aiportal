"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { FileSystemCreateFormValues } from "../lib/schema";
import { useFieldArray, useFormContext } from "react-hook-form";
import { useTranslations } from "next-intl";

export default function TagsInlineEditor({
  fieldName,
}: {
  fieldName: "tags" | "mountTargetTags";
}) {
  const t = useTranslations("fileSystems.wizard");
  const { control, register } = useFormContext<FileSystemCreateFormValues>();
  const { fields, append, remove } = useFieldArray({ control, name: fieldName });

  return (
    <details className="rounded-lg border border-gray-200 p-3 dark:border-gray-800">
      <summary className="cursor-pointer font-medium">{t("tags")}</summary>
      <div className="mt-3 space-y-2">
        {fields.map((field, index) => (
          <div key={field.id} className="flex flex-wrap gap-2">
            <Input placeholder="namespace" {...register(`${fieldName}.${index}.namespace`)} />
            <Input placeholder="key" {...register(`${fieldName}.${index}.key`)} />
            <Input placeholder="value" {...register(`${fieldName}.${index}.value`)} />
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