"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldLabel } from "@/components/ui/field";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { useFormContext } from "react-hook-form";
import { summarizeMlFramework } from "../../lib/compatibility";
import { compartmentLabelForJob } from "../../lib/migrate-job-record";
import { getMlSampleDataset } from "../../lib/sample-datasets";
import { formValuesToJobConfig, type MlJobFormValues } from "../../lib/schema";
import { getComputeShape } from "@/components/main/compute/catalog/compute-shapes";
import MlWizardStepShell from "../ml-wizard-step-shell";

export default function MlJobReviewRunStep() {
  const t = useTranslations("mlService.create.wizard.review");
  const { watch, setValue } = useFormContext<MlJobFormValues>();
  const values = watch();
  const [jsonOpen, setJsonOpen] = useState(false);
  const config = formValuesToJobConfig(values);
  const shape = getComputeShape(config.shapeId);
  const ds = config.trainingDatasetId
    ? getMlSampleDataset(config.trainingDatasetId)
    : config.evaluationDatasetId
      ? getMlSampleDataset(config.evaluationDatasetId)
      : undefined;

  const previewJson = JSON.stringify(config, null, 2);

  return (
    <MlWizardStepShell title={t("title")} description={t("subtitle")}>
      <dl className="app-surface-card space-y-3 p-4 text-sm">
        <ReviewRow label={t("name")} value={values.name} />
        <ReviewRow
          label={t("compartment")}
          value={compartmentLabelForJob({
            id: "preview",
            name: values.name,
            compartmentId: values.compartmentId,
            status: "draft",
            jobType: values.jobType,
            createdAt: new Date().toISOString(),
            config,
            activity: [],
          })}
        />
        <ReviewRow label={t("jobType")} value={t(`jobTypes.${values.jobType}`)} />
        <ReviewRow label={t("framework")} value={summarizeMlFramework(values)} />
        <ReviewRow label={t("dataset")} value={ds?.name ?? config.fileSystemId ?? "—"} />
        <ReviewRow label={t("shape")} value={shape?.displayName ?? config.shapeId} />
      </dl>

      <button
        type="button"
        className="text-brand-emphasis text-start text-sm font-medium hover:underline"
        onClick={() => setJsonOpen((o) => !o)}
      >
        {t("jsonToggle")}
      </button>
      {jsonOpen ? (
        <pre className="max-h-64 overflow-auto rounded-md bg-gray-50 p-3 font-mono text-xs dark:bg-gray-900">
          {previewJson}
        </pre>
      ) : null}

      <Field orientation="horizontal" className="items-start gap-2">
        <Checkbox
          checked={values.termsAccepted}
          onCheckedChange={(c) => setValue("termsAccepted", Boolean(c), { shouldValidate: true })}
        />
        <FieldLabel className="font-normal">{t("termsLabel")}</FieldLabel>
      </Field>
    </MlWizardStepShell>
  );
}

function ReviewRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-3">
      <dt className="text-muted-foreground-sm">{label}</dt>
      <dd className="max-w-[60%] text-end font-medium">{value}</dd>
    </div>
  );
}