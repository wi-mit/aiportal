"use client";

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
import { idsToSelectItems } from "@/components/main/storage/file-systems/lib/select-items";
import { DatabaseIcon, FolderIcon } from "@/icons";
import { useTranslations } from "next-intl";
import { useMemo } from "react";
import { useFormContext } from "react-hook-form";
import { listMlFileSystemsForCompartment } from "../../lib/catalog-adapters";
import { ML_SAMPLE_DATASETS } from "../../lib/sample-datasets";
import type { MlJobFormValues } from "../../lib/schema";
import MlWizardStepShell from "../ml-wizard-step-shell";

export default function MlJobDatasetOutputStep() {
  const t = useTranslations("mlService.create.wizard.dataset");
  const { watch, setValue, register } = useFormContext<MlJobFormValues>();
  const jobType = watch("jobType");
  const dataSourceType = watch("dataSourceType");
  const compartmentId = watch("compartmentId");
  const outputType = watch("outputDestinationType");

  const fileSystems = useMemo(
    () => listMlFileSystemsForCompartment(compartmentId),
    [compartmentId],
  );
  const fsItems = useMemo(
    () => idsToSelectItems(fileSystems.map((fs) => ({ id: fs.id, label: fs.name }))),
    [fileSystems],
  );

  const trainingDatasets = ML_SAMPLE_DATASETS.filter((d) =>
    d.compatibleJobTypes.includes(jobType === "evaluation" ? "training" : jobType),
  );

  return (
    <MlWizardStepShell title={t("title")} description={t("subtitle")}>
      <Field>
        <FieldLabel>{t("dataSourceLabel")}</FieldLabel>
        <div className="grid gap-2 sm:grid-cols-2">
          <NetworkAccessMethodCard
            selected={dataSourceType === "sample"}
            title={t("sampleData")}
            description={t("sampleDataDesc")}
            icon={<DatabaseIcon className="size-5" aria-hidden />}
            onSelect={() => setValue("dataSourceType", "sample", { shouldValidate: true })}
          />
          <NetworkAccessMethodCard
            selected={dataSourceType === "file_system"}
            title={t("fileSystem")}
            description={t("fileSystemDesc")}
            icon={<FolderIcon className="size-5" aria-hidden />}
            onSelect={() => setValue("dataSourceType", "file_system", { shouldValidate: true })}
          />
        </div>
      </Field>

      {dataSourceType === "sample" ? (
        <>
          {jobType !== "evaluation" ? (
            <Field>
              <FieldLabel>{t("trainingDatasetLabel")}</FieldLabel>
              <Select
                value={watch("trainingDatasetId")}
                onValueChange={(v) => v && setValue("trainingDatasetId", v)}
              >
                <SelectTrigger>
                  <SelectValue placeholder={t("datasetPlaceholder")} />
                </SelectTrigger>
                <SelectContent>
                  {trainingDatasets.map((ds) => (
                    <SelectItem key={ds.id} value={ds.id}>
                      {ds.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
          ) : (
            <Field>
              <FieldLabel>{t("evaluationDatasetLabel")}</FieldLabel>
              <Select
                value={watch("evaluationDatasetId")}
                onValueChange={(v) => v && setValue("evaluationDatasetId", v)}
              >
                <SelectTrigger>
                  <SelectValue placeholder={t("datasetPlaceholder")} />
                </SelectTrigger>
                <SelectContent>
                  {ML_SAMPLE_DATASETS.filter((d) => d.compatibleJobTypes.includes("evaluation")).map(
                    (ds) => (
                      <SelectItem key={ds.id} value={ds.id}>
                        {ds.name}
                      </SelectItem>
                    ),
                  )}
                </SelectContent>
              </Select>
            </Field>
          )}
        </>
      ) : (
        <>
          <Field>
            <FieldLabel>{t("fileSystemLabel")}</FieldLabel>
            <Select
              items={fsItems}
              value={watch("fileSystemId")}
              onValueChange={(v) => v && setValue("fileSystemId", v)}
            >
              <SelectTrigger>
                <SelectValue placeholder={t("fileSystemPlaceholder")} />
              </SelectTrigger>
              <SelectContent>
                {fsItems.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field>
            <FieldLabel>{t("datasetPathLabel")}</FieldLabel>
            <Input {...register("datasetDirectory")} placeholder="/datasets/train" />
          </Field>
        </>
      )}

      <Field>
        <FieldLabel>{t("outputLabel")}</FieldLabel>
        <OutputDestinationCards
          outputType={outputType}
          onSelect={(type: "platform_managed" | "file_system") =>
            setValue("outputDestinationType", type, { shouldValidate: true })
          }
          t={t}
        />
      </Field>

      {outputType === "file_system" ? (
        <Field>
          <FieldLabel>{t("outputFsLabel")}</FieldLabel>
          <Select
            value={watch("outputFileSystemId")}
            onValueChange={(v) => v && setValue("outputFileSystemId", v)}
          >
            <SelectTrigger>
              <SelectValue placeholder={t("fileSystemPlaceholder")} />
            </SelectTrigger>
            <SelectContent>
              {fsItems.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
      ) : null}

      <Field>
        <FieldLabel>{t("outputPathLabel")}</FieldLabel>
        <Input {...register("outputDirectory")} />
      </Field>
    </MlWizardStepShell>
  );
}

function OutputDestinationCards({
  outputType,
  onSelect,
  t,
}: {
  outputType: string;
  onSelect: (type: "platform_managed" | "file_system") => void;
  t: ReturnType<typeof useTranslations>;
}) {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <NetworkAccessMethodCard
        selected={outputType === "platform_managed"}
        title={t("platformOutput")}
        description={t("platformOutputDesc")}
        icon={<DatabaseIcon className="size-5" aria-hidden />}
        onSelect={() => onSelect("platform_managed")}
      />
      <NetworkAccessMethodCard
        selected={outputType === "file_system"}
        title={t("fileSystemOutput")}
        description={t("fileSystemOutputDesc")}
        icon={<FolderIcon className="size-5" aria-hidden />}
        onSelect={() => onSelect("file_system")}
      />
    </div>
  );
}