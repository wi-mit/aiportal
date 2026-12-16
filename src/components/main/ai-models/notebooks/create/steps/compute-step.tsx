"use client";

import FieldLabelWithHint from "@/components/common/field-label-with-hint";
import GpuPlanCard from "@/components/main/infrastructure/gpu-instances/shared/gpu-plan-card";
import WizardSubsectionHeading from "@/components/main/infrastructure/gpu-instances/create/wizard-subsection-heading";
import { recommendOfferingForWorkload } from "@/components/main/infrastructure/gpu-instances/lib/compatibility";
import { listOfferingsForRegion } from "@/components/main/infrastructure/gpu-instances/lib/gpu-configuration";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RadioGroup } from "@/components/ui/radio-group";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTranslations } from "next-intl";
import { useMemo } from "react";
import { useFormContext } from "react-hook-form";
import {
  NOTEBOOK_GPU_NODE_TYPES,
  applyPlanToCustomFields,
  getGpuNodeType,
  getNotebookComputePlan,
  listPlansForSelection,
} from "../../mock/catalog";
import { formatMemoryCustomer, formatMemoryTooltip } from "../../lib/memory";
import {
  notebookOfferingIdFromPlanId,
  notebookPresetPlanIdForOffering,
} from "../../lib/notebook-gpu-catalog";
import { NOTEBOOK_WIZARD_FIELD_IDS } from "../notebook-wizard-scroll";
import type { NotebookFormValues } from "../../lib/schema";

export default function NotebookComputeStep() {
  const t = useTranslations("aiModels.notebooks.wizard.compute");
  const { watch, setValue } = useFormContext<NotebookFormValues>();
  const values = watch();
  const regionId = values.regionId;
  const environmentId = values.environmentId;

  const offeringViews = useMemo(
    () => (regionId ? listOfferingsForRegion(regionId) : []),
    [regionId],
  );

  const recommendedId = useMemo(
    () => recommendOfferingForWorkload("ai_training", regionId ?? "") ?? offeringViews[0]?.offering.id,
    [offeringViews, regionId],
  );

  const selectedOfferingId =
    values.gpuOfferingId ||
    notebookOfferingIdFromPlanId(values.computePlanId) ||
    "";

  const compatibleNodeTypes = useMemo(() => {
    return NOTEBOOK_GPU_NODE_TYPES.filter(
      (node) =>
        node.supportedRegions.includes(regionId) &&
        node.supportedEnvironmentIds.includes(environmentId),
    );
  }, [environmentId, regionId]);

  const activeNode =
    getGpuNodeType(values.gpuNodeTypeId) ??
    compatibleNodeTypes[0] ??
    NOTEBOOK_GPU_NODE_TYPES[0];

  const applyGpuOffering = (offeringId: string) => {
    const view = offeringViews.find((item) => item.offering.id === offeringId);
    if (!view?.selectable) {
      return;
    }
    const planId = notebookPresetPlanIdForOffering(offeringId);
    const plan = getNotebookComputePlan(planId);
    if (!plan) {
      return;
    }
    const patch = applyPlanToCustomFields(plan);
    setValue("computeMode", "preset", { shouldValidate: true });
    setValue("gpuOfferingId", offeringId, { shouldValidate: true });
    setValue("computePlanId", patch.computePlanId, { shouldValidate: true });
    setValue("gpuNodeTypeId", patch.gpuNodeTypeId, { shouldValidate: true });
    setValue("gpuCount", patch.gpuCount, { shouldValidate: true });
    setValue("vcpuCount", patch.vcpuCount, { shouldValidate: true });
    setValue("memoryMiB", patch.memoryMiB, { shouldValidate: true });
    setValue("computeType", patch.computeType, { shouldValidate: true });
  };

  const syncCustomFromNode = (nodeId: string) => {
    const node = getGpuNodeType(nodeId);
    if (!node) {
      return;
    }
    setValue("computeMode", "custom", { shouldValidate: true });
    setValue("gpuOfferingId", "", { shouldValidate: true });
    setValue("gpuNodeTypeId", nodeId, { shouldValidate: true });
    setValue("computeType", node.supportedGpuCounts[0] > 0 ? "gpu" : "cpu", {
      shouldValidate: true,
    });
    if (!node.supportedGpuCounts.includes(values.gpuCount)) {
      setValue("gpuCount", node.supportedGpuCounts[0] ?? 0, { shouldValidate: true });
    }
    if (!node.supportedVcpu.includes(values.vcpuCount)) {
      setValue("vcpuCount", node.supportedVcpu[0] ?? 4, { shouldValidate: true });
    }
    if (!node.supportedMemoryMiB.includes(values.memoryMiB)) {
      setValue("memoryMiB", node.supportedMemoryMiB[0] ?? 8192, { shouldValidate: true });
    }
    const plans = listPlansForSelection(regionId, environmentId);
    setValue("computePlanId", plans[0]?.id ?? "", { shouldValidate: true });
  };

  const presetPlansForEnv = useMemo(() => {
    return offeringViews.filter((view) => {
      const planId = notebookPresetPlanIdForOffering(view.offering.id);
      const plan = getNotebookComputePlan(planId);
      return (
        plan?.isPreset &&
        plan.supportedEnvironmentIds.includes(environmentId) &&
        plan.supportedRegions.includes(regionId)
      );
    });
  }, [environmentId, offeringViews, regionId]);

  return (
    <div
      id={NOTEBOOK_WIZARD_FIELD_IDS.compute}
      className="flex max-w-3xl flex-col gap-3"
    >
      <div>
        <h2 className="font-duco text-lg font-semibold text-gray-900 dark:text-white/90">
          {t("title")}
        </h2>
        <p className="mt-1 text-muted-foreground-sm">{t("subtitle")}</p>
      </div>

      <Tabs
        className="gap-2"
        value={values.computeMode}
        onValueChange={(mode) => {
          if (mode === "preset") {
            const pick =
              (selectedOfferingId &&
                offeringViews.find((v) => v.offering.id === selectedOfferingId)?.selectable &&
                selectedOfferingId) ||
              recommendedId;
            if (pick) {
              applyGpuOffering(pick);
            }
          } else {
            syncCustomFromNode(activeNode.id);
          }
        }}
      >
        <TabsList variant="line">
          <TabsTrigger value="preset">{t("mode.preset")}</TabsTrigger>
          <TabsTrigger value="custom">{t("mode.custom")}</TabsTrigger>
        </TabsList>
        <TabsContent value="preset" className="pt-2">
          {!regionId ? (
            <p className="text-muted-foreground-sm text-sm">{t("regionRequired")}</p>
          ) : presetPlansForEnv.length === 0 ? (
            <p className="text-muted-foreground-sm text-sm">{t("noPresets")}</p>
          ) : (
            <section className="space-y-3" aria-labelledby="notebook-gpu-choose-heading">
              <WizardSubsectionHeading
                id="notebook-gpu-choose-heading"
                title={t("sections.chooseGpu")}
                description={t("sections.chooseGpuDescription")}
              />
              <RadioGroup
                value={selectedOfferingId}
                onValueChange={(value) => value && applyGpuOffering(value)}
                className="grid items-start gap-3 sm:grid-cols-2"
              >
                {offeringViews.map((view) => (
                  <GpuPlanCard
                    key={view.offering.id}
                    view={view}
                    selected={selectedOfferingId === view.offering.id}
                    recommended={view.offering.id === recommendedId}
                  />
                ))}
              </RadioGroup>
            </section>
          )}
        </TabsContent>
        <TabsContent value="custom" className="space-y-4 pt-2">
          <FieldRow label={t("fields.gpuType")} hint={t("help.gpuType")}>
            <Select
              value={values.gpuNodeTypeId}
              onValueChange={(v) => v && syncCustomFromNode(v)}
            >
              <SelectTrigger className="h-11">
                <SelectValue placeholder={t("fields.gpuType")}>
                  {activeNode.label}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {compatibleNodeTypes.map((node) => (
                  <SelectItem key={node.id} value={node.id}>
                    {node.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FieldRow>
          <FieldRow label={t("fields.gpus")} hint={t("help.gpus")}>
            <Select
              value={String(values.gpuCount)}
              onValueChange={(v) =>
                v && setValue("gpuCount", Number(v), { shouldValidate: true })
              }
            >
              <SelectTrigger className="h-11">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {activeNode.supportedGpuCounts.map((count) => (
                  <SelectItem key={count} value={String(count)}>
                    {count}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FieldRow>
          <FieldRow label={t("fields.vcpus")} hint={t("help.vcpus")}>
            <Select
              value={String(values.vcpuCount)}
              onValueChange={(v) =>
                v && setValue("vcpuCount", Number(v), { shouldValidate: true })
              }
            >
              <SelectTrigger className="h-11">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {activeNode.supportedVcpu.map((vcpu) => (
                  <SelectItem key={vcpu} value={String(vcpu)}>
                    {vcpu}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FieldRow>
          <FieldRow
            label={t("fields.memory")}
            hint={t("help.memory", { detail: formatMemoryTooltip(values.memoryMiB) })}
          >
            <Select
              value={String(values.memoryMiB)}
              onValueChange={(v) =>
                v && setValue("memoryMiB", Number(v), { shouldValidate: true })
              }
            >
              <SelectTrigger className="h-11">
                <SelectValue placeholder={t("fields.memory")}>
                  {formatMemoryCustomer(values.memoryMiB)}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {activeNode.supportedMemoryMiB.map((mib) => (
                  <SelectItem key={mib} value={String(mib)}>
                    {formatMemoryCustomer(mib)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FieldRow>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function FieldRow({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid gap-2 sm:grid-cols-[10rem_1fr] sm:items-center">
      <div className="pt-0.5">
        {hint ? (
          <FieldLabelWithHint label={label} hint={hint} useFieldLabel={false} />
        ) : (
          <p className="text-sm font-medium text-gray-800 dark:text-white/90">{label}</p>
        )}
      </div>
      <div>{children}</div>
    </div>
  );
}