"use client";

import {
  filterComputeShapesByVendorAndType,
  getComputeShape,
  type ComputeResourceType,
  type ComputeShape,
} from "@/components/main/compute/catalog/compute-shapes";
import {
  SHAPE_BROWSE_VENDORS,
  shapeBrowseVendorFromShape,
  type ShapeBrowseVendorId,
} from "@/components/main/compute/catalog/shape-vendors";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import ShapeBrowseFilterGrid from "./shape-browse-filter-grid";
import ShapeCatalogListing from "./shape-catalog-listing";
import ShapeDrawerFooter from "./shape-drawer-footer";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedId: string;
  onSelect: (shape: ComputeShape) => void;
  /** When set, only shapes matching this predicate appear in the catalog. */
  shapePredicate?: (shape: ComputeShape) => boolean;
}

export default function ShapeSelectDrawer({
  open,
  onOpenChange,
  selectedId,
  onSelect,
  shapePredicate,
}: Props) {
  const t = useTranslations("compute.wizard.shapeDrawer");
  const currentShape = getComputeShape(selectedId);

  const [vendor, setVendor] = useState<ShapeBrowseVendorId>("nvidia");
  const [hostType, setHostType] = useState<ComputeResourceType>("virtual_machine");
  const [pendingShapeId, setPendingShapeId] = useState<string | null>(null);

  const vendorMeta = SHAPE_BROWSE_VENDORS.find((v) => v.id === vendor);

  useEffect(() => {
    if (!open) {
      return;
    }
    setVendor(shapeBrowseVendorFromShape(currentShape?.gpuVendor));
    setHostType(currentShape?.resourceType ?? "virtual_machine");
    setPendingShapeId(selectedId || null);
  }, [open, currentShape?.gpuVendor, currentShape?.resourceType, selectedId]);

  const tableShapes = useMemo(() => {
    if (!vendorMeta?.hasShapes || !vendorMeta.gpuVendor) {
      return [];
    }
    const rows = filterComputeShapesByVendorAndType(vendorMeta.gpuVendor, hostType);
    return shapePredicate ? rows.filter(shapePredicate) : rows;
  }, [hostType, vendorMeta, shapePredicate]);

  useEffect(() => {
    if (!open || !vendorMeta?.hasShapes) {
      return;
    }
    const stillValid = tableShapes.some((s) => s.id === pendingShapeId);
    if (!stillValid) {
      setPendingShapeId(null);
    }
  }, [hostType, vendor, open, vendorMeta?.hasShapes, tableShapes, pendingShapeId]);

  const canConfirm =
    vendorMeta?.hasShapes === true &&
    pendingShapeId != null &&
    tableShapes.some((s) => s.id === pendingShapeId);

  const handleConfirm = () => {
    const shape = pendingShapeId ? getComputeShape(pendingShapeId) : undefined;
    if (!shape) {
      return;
    }
    onSelect(shape);
    onOpenChange(false);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="flex flex-col gap-0 p-6 pe-14 data-[side=right]:w-full data-[side=right]:max-w-none data-[side=right]:sm:w-3/4 data-[side=right]:sm:max-w-none"
      >
        <SheetHeader className="shrink-0 pe-2 pb-4">
          <SheetTitle>{t("browseTitle")}</SheetTitle>
          <SheetDescription>{t("browseDescription")}</SheetDescription>
        </SheetHeader>

        <div className="flex min-h-0 flex-1 flex-col gap-4">
          <ShapeBrowseFilterGrid
            vendor={vendor}
            onVendorChange={setVendor}
            hostType={hostType}
            onHostTypeChange={setHostType}
          />

          <div className="custom-scrollbar min-h-0 flex-1 overflow-y-auto">
              {vendorMeta?.hasShapes ? (
                tableShapes.length > 0 ? (
                  <ShapeCatalogListing
                    shapes={tableShapes}
                    pendingId={pendingShapeId}
                    onPendingChange={setPendingShapeId}
                  />
                ) : (
                  <p className="text-muted-foreground-sm py-8 text-center text-sm">
                    {t("emptyNvidiaHostType")}
                  </p>
                )
              ) : (
                <div className="app-surface-card rounded-md border border-dashed border-gray-300 p-10 text-center dark:border-gray-700">
                  <p className="font-medium text-gray-800 dark:text-white/90">
                    {t("emptyAmdTitle")}
                  </p>
                  <p className="mt-2 text-muted-foreground-sm">{t("emptyAmdBody")}</p>
                </div>
              )}
          </div>
        </div>

        <ShapeDrawerFooter
          canConfirm={canConfirm}
          onCancel={() => onOpenChange(false)}
          onConfirm={handleConfirm}
        />
      </SheetContent>
    </Sheet>
  );
}