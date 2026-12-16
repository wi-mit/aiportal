"use client";

import {
  formatCpuMemory,
  formatGpuConfig,
  formatShapeBuildSummary,
  type ComputeShape,
} from "@/components/main/compute/catalog/compute-shapes";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useTranslations } from "next-intl";

interface ShapeDetailDialogProps {
  shape: ComputeShape | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function ShapeDetailDialog({
  shape,
  open,
  onOpenChange,
}: ShapeDetailDialogProps) {
  const t = useTranslations("compute.wizard.shapeDrawer.detail");

  if (!shape) {
    return null;
  }

  const hostTypeLabel =
    shape.resourceType === "virtual_machine" ? t("hostVirtualMachine") : t("hostBareMetal");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="gap-0 p-0 sm:max-w-lg">
        <DialogHeader className="border-b border-gray-200 px-6 py-4 dark:border-gray-800">
          <DialogTitle>{shape.displayName}</DialogTitle>
          <DialogDescription>{t("subtitle")}</DialogDescription>
        </DialogHeader>
        <div className="custom-scrollbar max-h-[min(70vh,28rem)] overflow-y-auto px-6 py-4">
          <p className="mb-3 text-sm font-semibold text-gray-800 dark:text-white/90">
            {t("sectionTitle")}
          </p>
          <dl className="divide-y divide-gray-200 dark:divide-gray-800">
            <DetailRow label={t("hostType")} value={hostTypeLabel} />
            <DetailRow label={t("shapeBuild")} value={formatShapeBuildSummary(shape)} />
            <DetailRow label={t("gpu")} value={formatGpuConfig(shape)} />
            <DetailRow label={t("cpuTopology")} value={shape.cpuTopology} />
            <DetailRow label={t("cpuMemory")} value={formatCpuMemory(shape)} />
            <DetailRow label={t("networkNorthSouth")} value={shape.northSouthBandwidth} />
            <DetailRow label={t("networkEastWest")} value={shape.eastWestBandwidth} />
            {shape.networkDeviceDetails ? (
              <DetailRow label={t("networkDevices")} value={shape.networkDeviceDetails} />
            ) : null}
            {shape.gpuInterconnectDetails ? (
              <DetailRow label={t("gpuInterconnect")} value={shape.gpuInterconnectDetails} />
            ) : null}
            {shape.noOversubscription ? (
              <DetailRow label={t("oversubscription")} value={t("noOversubscription")} />
            ) : null}
            <DetailRow label={t("security")} value={t("securityShielded")} />
          </dl>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid gap-1 py-3 sm:grid-cols-[minmax(0,10rem)_1fr] sm:gap-4">
      <dt className="text-sm font-semibold text-gray-800 dark:text-white/90">{label}</dt>
      <dd className="text-sm text-muted-foreground-sm">{value}</dd>
    </div>
  );
}