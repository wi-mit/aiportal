"use client";

import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Link } from "@/i18n/navigation";
import { ChevronDownIcon, ListIcon } from "@/icons";
import { useTranslations } from "next-intl";
import { formatDisplayDate } from "../lib/records";
import { notebookOverviewFields } from "../lib/notebook-details-meta";
import type { NotebookRecord } from "../mock/types";
import DetailLabelValueList from "./detail-label-value-list";

export default function NotebookOverviewInfoCard({ notebook }: { notebook: NotebookRecord }) {
  const t = useTranslations("aiModels.notebooks.details");
  const meta = notebookOverviewFields(notebook);

  const deploymentLabel =
    meta.deployment === "succeeded"
      ? t("deploymentSucceeded")
      : meta.deployment === "failed"
        ? t("deploymentFailed")
        : t("deploymentProvisioning");

  const computeInstance =
    meta.computeInstanceRef?.trim() ||
    (notebook.status === "running" || notebook.status === "stopped"
      ? t("computeInstanceManaged")
      : t("computeInstanceNone"));

  return (
    <section className="rounded-md border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/3">
      <div className="flex items-center gap-2 border-b border-gray-100 px-4 py-3 dark:border-gray-800">
        <ListIcon className="size-4 text-brand-500" aria-hidden />
        <h2 className="text-sm font-semibold text-brand-emphasis">{t("overviewCardTitle")}</h2>
      </div>
      <div className="px-4 py-4">
        <DetailLabelValueList
          rows={[
            { label: t("fields.name"), value: meta.technicalName },
            { label: t("computeInstance"), value: computeInstance },
            { label: t("serviceSku"), value: meta.serviceSkuLabel },
            { label: t("serviceType"), value: t("serviceTypeValue") },
            {
              label: t("fields.project"),
              value: (
                <span className="flex flex-col gap-0.5">
                  <Link
                    href={`/ai-models/projects/${meta.projectId}`}
                    className="text-brand-emphasis hover:underline"
                  >
                    {meta.projectDisplay}
                  </Link>
                  <span className="text-muted-foreground-xs font-mono text-xs font-normal">
                    {meta.workspaceName}
                  </span>
                </span>
              ),
            },
            { label: t("fields.image"), value: meta.imageName },
            {
              label: t("gpuType"),
              value: meta.gpuType,
            },
            { label: t("gpus"), value: String(meta.gpuCount) },
            { label: t("vcpus"), value: String(meta.vcpuCount) },
            { label: t("memory"), value: meta.memoryDisplay },
            { label: t("deploymentStatus"), value: deploymentLabel },
            {
              label: t("runtimeStatusLabel"),
              value: t(`lifecycleStatus.${meta.runtimeStatus}`),
            },
          ]}
        />

        <Collapsible className="mt-4 border-t border-gray-100 pt-3 dark:border-gray-800">
          <CollapsibleTrigger className="flex w-full items-center gap-2 text-sm font-medium text-brand-emphasis">
            <ChevronDownIcon className="size-4 transition-transform in-data-panel-open:rotate-180" />
            {t("technicalConfigTitle")}
          </CollapsibleTrigger>
          <CollapsibleContent className="mt-3">
            <DetailLabelValueList
              rows={[
                { label: t("tech.resourceId"), value: meta.resourceId },
                { label: t("tech.workspaceRef"), value: meta.workspaceId },
                { label: t("tech.serviceSkuId"), value: meta.serviceSkuId },
                { label: t("tech.notebookImageId"), value: meta.notebookImageId },
                { label: t("tech.gpuNodeTypeId"), value: meta.gpuNodeTypeId },
                {
                  label: t("tech.memoryMiB"),
                  value: String(meta.memoryMiB),
                },
                { label: t("tech.createdAt"), value: formatDisplayDate(meta.createdAt) },
                { label: t("tech.updatedAt"), value: formatDisplayDate(meta.updatedAt) },
              ]}
            />
          </CollapsibleContent>
        </Collapsible>
      </div>
    </section>
  );
}