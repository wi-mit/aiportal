"use client";

import { useTranslations } from "next-intl";
import { useFormContext } from "react-hook-form";
import { rowsToRecord, validateMetadataRows, type MetadataRow } from "../../lib/metadata";
import type { ProjectFormValues } from "../../lib/schema";
import KeyValueMetadataEditor from "../../shared/key-value-metadata-editor";

interface WorkspaceMetadataStepProps {
  labelError: string | null;
  annotationError: string | null;
  onLabelErrorChange: (key: string | null) => void;
  onAnnotationErrorChange: (key: string | null) => void;
}

export default function WorkspaceMetadataStep({
  labelError,
  annotationError,
  onLabelErrorChange,
  onAnnotationErrorChange,
}: WorkspaceMetadataStepProps) {
  const tStep = useTranslations("aiModels.projects.wizard.metadata");
  const tForm = useTranslations("aiModels.projects.form");
  const { watch, setValue } = useFormContext<ProjectFormValues>();

  const labelRows = watch("labelRows");
  const annotationRows = watch("annotationRows");

  const setLabelRows = (rows: MetadataRow[]) => {
    setValue("labelRows", rows, { shouldDirty: true });
    onLabelErrorChange(null);
  };

  const setAnnotationRows = (rows: MetadataRow[]) => {
    setValue("annotationRows", rows, { shouldDirty: true });
    onAnnotationErrorChange(null);
  };

  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <div>
        <h2 className="font-duco text-lg font-semibold text-gray-900 dark:text-white/90">
          {tStep("title")}
        </h2>
        <p className="mt-1 text-muted-foreground-sm">{tStep("subtitle")}</p>
        <p className="mt-2 text-xs text-muted-foreground-xs">
          {tForm("sections.metadataDescription")}
        </p>
      </div>

      <KeyValueMetadataEditor
        kind="labels"
        rows={labelRows}
        onChange={setLabelRows}
        errorKey={labelError}
      />
      <KeyValueMetadataEditor
        kind="annotations"
        rows={annotationRows}
        onChange={setAnnotationRows}
        errorKey={annotationError}
      />
    </div>
  );
}

export function validateWorkspaceMetadataStep(values: ProjectFormValues): {
  labelError: string | null;
  annotationError: string | null;
  ok: boolean;
} {
  const labelIssue = validateMetadataRows(values.labelRows);
  const annotationIssue = validateMetadataRows(values.annotationRows);
  return {
    labelError: labelIssue,
    annotationError: annotationIssue,
    ok: !labelIssue && !annotationIssue,
  };
}

export function workspaceFormToSubmitValues(values: ProjectFormValues) {
  return {
    workspaceName: values.workspaceName.trim().toLowerCase(),
    displayName: values.displayName?.trim() || undefined,
    description: values.description?.trim() || undefined,
    labels: rowsToRecord(values.labelRows),
    annotations: rowsToRecord(values.annotationRows),
  };
}