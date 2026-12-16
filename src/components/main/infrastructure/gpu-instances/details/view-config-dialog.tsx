"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useTranslations } from "next-intl";
import { buildGpuReviewResult } from "../lib/review-configuration";
import { formatGpuConfig, formatProjectName, formatRegion } from "../lib/format-instance";
import { getOffering } from "../lib/compatibility";
import { resolveOperatingSystemLabel, resolveEnvironmentImageLabel } from "../lib/instance-record";
import { STORAGE_TYPES } from "../mock/catalog";
import type { GpuInstanceRecord, SecurityGroupOption } from "../mock/types";
import DetailPairGrid from "./shared/detail-pair-grid";
import { gpuOutlineActionClass } from "../shared/gpu-button-classes";

interface ViewConfigDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  record: GpuInstanceRecord;
  securityGroups: SecurityGroupOption[];
}

export default function ViewConfigDialog({
  open,
  onOpenChange,
  record,
  securityGroups,
}: ViewConfigDialogProps) {
  const t = useTranslations("gpuInstances.details.viewConfig");
  const review = buildGpuReviewResult(record.form, securityGroups);
  const offering = getOffering(record.form.gpuOfferingId);
  const bootType = STORAGE_TYPES.find((s) => s.id === record.form.bootDiskTypeId);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{t("title")}</DialogTitle>
          <DialogDescription>{t("description")}</DialogDescription>
        </DialogHeader>

        <div className="mb-4 flex items-center gap-2">
          <span className="text-muted-foreground-sm">{t("validation")}</span>
          <Badge
            variant="light"
            color={
              review.status === "VALID"
                ? "success"
                : review.status === "INVALID"
                  ? "error"
                  : "warning"
            }
          >
            {t(`status.${review.status}`)}
          </Badge>
        </div>

        <DetailPairGrid
          pairs={[
            { label: t("fields.instanceName"), value: record.form.instanceName },
            { label: t("fields.project"), value: formatProjectName(record.form.projectId) },
            { label: t("fields.region"), value: formatRegion(record) },
            { label: t("fields.gpu"), value: formatGpuConfig(record) },
            { label: t("fields.offering"), value: offering?.name ?? "—" },
            { label: t("fields.os"), value: resolveOperatingSystemLabel(record.form) },
            { label: t("fields.environment"), value: resolveEnvironmentImageLabel(record.form) },
            {
              label: t("fields.bootDisk"),
              value: `${record.form.bootDiskSizeGb} GB · ${bootType?.label ?? "—"}`,
            },
            { label: t("fields.vpc"), value: record.form.vpcId },
            { label: t("fields.subnet"), value: record.form.subnetId },
            {
              label: t("fields.endpoint"),
              value: record.form.endpointEnabled ? t("endpointOn") : t("endpointOff"),
            },
          ]}
        />

        {review.issues.length ? (
          <div className="mt-6 rounded-md border border-brand-200 bg-brand-50 p-4 dark:border-brand-500/30 dark:bg-brand-500/10">
            <p className="mb-2 text-sm font-medium text-brand-900 dark:text-brand-100">
              {t("issuesTitle")}
            </p>
            <ul className="list-disc space-y-1 ps-4 text-sm text-brand-900 dark:text-brand-100">
              {review.issues.slice(0, 8).map((issue) => (
                <li key={issue.id}>{issue.message}</li>
              ))}
            </ul>
          </div>
        ) : null}

        <div className="mt-6 flex justify-end">
          <Button
            type="button"
            variant="outline"
            className={gpuOutlineActionClass}
            onClick={() => onOpenChange(false)}
          >
            {t("close")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}