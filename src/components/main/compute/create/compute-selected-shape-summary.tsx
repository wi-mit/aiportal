"use client";

import {
  formatShapeBuildSummary,
  getComputeShape,
  type ComputeShape,
} from "@/components/main/compute/catalog/compute-shapes";
import { shapeBrowseVendorFromShape } from "@/components/main/compute/catalog/shape-vendors";
import ShapeVendorLogo from "@/components/main/compute/create/shape-vendor-logo";
import { Button } from "@/components/ui/button";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";

interface ComputeSelectedShapeSummaryProps {
  shapeId: string | undefined;
  onChangeShape: () => void;
  changeShapeLabel: string;
}

export default function ComputeSelectedShapeSummary({
  shapeId,
  onChangeShape,
  changeShapeLabel,
}: ComputeSelectedShapeSummaryProps) {
  const t = useTranslations("compute.wizard.shape");
  const tDrawer = useTranslations("compute.wizard.shapeDrawer");
  const shape = getComputeShape(shapeId);
  const vendorId = shapeBrowseVendorFromShape(shape?.gpuVendor);

  if (!shape) {
    return (
      <div className="rounded-lg border border-gray-200 p-4 dark:border-gray-800">
        <p className="text-muted-foreground-sm">{t("noShapeSelected")}</p>
        <Button type="button" variant="brandOutline" className="mt-3" onClick={onChangeShape}>
          {changeShapeLabel}
        </Button>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-gray-200 dark:border-gray-800">
      <div className="flex flex-col gap-4 border-b border-gray-200 p-4 dark:border-gray-800 sm:flex-row sm:items-start sm:gap-6">
        {shape ? (
          <div className="w-full max-w-40 shrink-0 sm:w-40">
            <ShapeVendorLogo vendorId={vendorId} size="summary" className="w-full" />
          </div>
        ) : null}
        <dl className="min-w-0 flex-1 divide-y divide-gray-200 dark:divide-gray-800">
          <SummaryRow label={t("shapeRow")} value={shape.displayName} />
          <SummaryRow label={t("shapeBuildRow")} value={formatShapeBuildSummary(shape)} />
          <SummaryRow label={t("securityRow")} value={tDrawer("securityShielded")} />
        </dl>
      </div>
      <div className="p-4">
        <Button type="button" variant="brandOutline" onClick={onChangeShape}>
          {changeShapeLabel}
        </Button>
      </div>
    </div>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-[minmax(0,10rem)_1fr] sm:gap-4">
      <dt className="text-sm font-semibold text-gray-800 dark:text-white/90">{label}</dt>
      <dd className={cn("text-sm text-muted-foreground-sm")}>{value}</dd>
    </div>
  );
}