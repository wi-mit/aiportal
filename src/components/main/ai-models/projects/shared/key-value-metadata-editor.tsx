"use client";

import FieldLabelWithHint from "@/components/common/field-label-with-hint";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { PlusIcon, TrashBinIcon } from "@/icons";
import type { MetadataRow } from "../lib/metadata";
import { useTranslations } from "next-intl";

interface KeyValueMetadataEditorProps {
  kind: "labels" | "annotations";
  rows: MetadataRow[];
  onChange: (rows: MetadataRow[]) => void;
  readOnly?: boolean;
  errorKey?: string | null;
}

export default function KeyValueMetadataEditor({
  kind,
  rows,
  onChange,
  readOnly,
  errorKey,
}: KeyValueMetadataEditorProps) {
  const t = useTranslations("aiModels.projects.form.metadata");
  const tKind = useTranslations(`aiModels.projects.form.${kind}`);

  const addRow = () => onChange([...rows, { key: "", value: "" }]);

  const updateRow = (index: number, patch: Partial<MetadataRow>) => {
    const next = [...rows];
    next[index] = { ...next[index], ...patch };
    onChange(next);
  };

  const removeRow = (index: number) => {
    onChange(rows.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-3">
      <FieldLabelWithHint
        label={tKind("title")}
        hint={tKind("description")}
        useFieldLabel={false}
        className="text-sm font-medium text-gray-900 dark:text-white/90"
      />
      {rows.length === 0 ? (
        <p className="text-muted-foreground-xs text-sm">{tKind("empty")}</p>
      ) : (
        <div className="space-y-2">
          {rows.map((row, index) => (
            <div
              key={`${kind}-${index}`}
              className="grid gap-2 sm:grid-cols-[1fr_1fr_auto] sm:items-end"
            >
              <Field>
                <FieldLabel className="text-xs">{t("keyLabel")}</FieldLabel>
                <Input
                  value={row.key}
                  readOnly={readOnly}
                  placeholder={tKind("keyPlaceholder")}
                  onChange={(e) => updateRow(index, { key: e.target.value })}
                />
              </Field>
              <Field>
                <FieldLabel className="text-xs">{t("valueLabel")}</FieldLabel>
                <Input
                  value={row.value}
                  readOnly={readOnly}
                  placeholder={tKind("valuePlaceholder")}
                  onChange={(e) => updateRow(index, { value: e.target.value })}
                />
              </Field>
              {!readOnly ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="shrink-0 text-brand-magenta-600"
                  aria-label={t("removeRow")}
                  onClick={() => removeRow(index)}
                >
                  <TrashBinIcon className="size-4" />
                </Button>
              ) : null}
            </div>
          ))}
        </div>
      )}
      {errorKey ? (
        <p className="text-sm text-brand-magenta-600">{t(`errors.${errorKey}`)}</p>
      ) : null}
      {!readOnly ? (
        <Button type="button" variant="brandOutline" size="sm" onClick={addRow}>
          <PlusIcon className="size-4" />
          {tKind("add")}
        </Button>
      ) : null}
    </div>
  );
}