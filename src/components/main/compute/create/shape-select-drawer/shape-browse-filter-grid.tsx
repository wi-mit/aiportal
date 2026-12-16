"use client";

import type { ComputeResourceType } from "@/components/main/compute/catalog/compute-shapes";
import {
  SHAPE_BROWSE_VENDORS,
  type ShapeBrowseVendorId,
} from "@/components/main/compute/catalog/shape-vendors";
import ShapeVendorLogo from "@/components/main/compute/create/shape-vendor-logo";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";

interface ShapeBrowseFilterGridProps {
  vendor: ShapeBrowseVendorId;
  onVendorChange: (id: ShapeBrowseVendorId) => void;
  hostType: ComputeResourceType;
  onHostTypeChange: (type: ComputeResourceType) => void;
}

export default function ShapeBrowseFilterGrid({
  vendor,
  onVendorChange,
  hostType,
  onHostTypeChange,
}: ShapeBrowseFilterGridProps) {
  const tVendors = useTranslations("compute.wizard.shapeDrawer.vendors");
  const tHost = useTranslations("compute.wizard.shapeDrawer.hostTypes");

  const selectedCard =
    "border-brand-500 bg-brand-50 dark:border-brand-400 dark:bg-brand-500/10";
  const idleCard =
    "border-gray-200 bg-white hover:border-brand-300 dark:border-gray-800 dark:bg-transparent dark:hover:border-brand-500/40";

  return (
    <div className="flex flex-col gap-2">
      <div
        className="flex flex-col gap-2 min-[720px]:flex-row min-[720px]:items-stretch"
        role="group"
      >
        <div
          className="flex shrink-0 gap-2"
          role="tablist"
          aria-label={tVendors("railLabel")}
        >
          {SHAPE_BROWSE_VENDORS.map((v) => {
            const selected = vendor === v.id;
            return (
              <button
                key={v.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => onVendorChange(v.id)}
                className={cn(
                  "flex min-w-0 flex-1 items-center justify-center gap-2 rounded-md border px-2.5 py-2 transition-colors min-[720px]:flex-none min-[720px]:px-3",
                  selected ? selectedCard : idleCard,
                )}
              >
                <ShapeVendorLogo vendorId={v.id} size="filterCompact" />
                <span className="text-xs font-semibold text-gray-800 dark:text-white/90">
                  {tVendors(v.labelKey)}
                </span>
              </button>
            );
          })}
        </div>

        <div
          className="flex min-w-0 flex-1 flex-col gap-2 min-[720px]:flex-row"
          role="radiogroup"
          aria-label={tHost("groupLabel")}
        >
          <HostTypeCard
            selected={hostType === "virtual_machine"}
            onSelect={() => onHostTypeChange("virtual_machine")}
            title={tHost("virtualMachine")}
            description={tHost("virtualMachineDesc")}
            selectedCard={selectedCard}
            idleCard={idleCard}
          />
          <HostTypeCard
            selected={hostType === "bare_metal"}
            onSelect={() => onHostTypeChange("bare_metal")}
            title={tHost("bareMetal")}
            description={tHost("bareMetalDesc")}
            selectedCard={selectedCard}
            idleCard={idleCard}
          />
        </div>
      </div>
    </div>
  );
}

function HostTypeCard({
  selected,
  onSelect,
  title,
  description,
  selectedCard,
  idleCard,
}: {
  selected: boolean;
  onSelect: () => void;
  title: string;
  description: string;
  selectedCard: string;
  idleCard: string;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      className={cn(
        "flex w-full flex-col justify-center rounded-md border px-3 py-2.5 text-start transition-colors min-[720px]:flex-1",
        selected ? selectedCard : idleCard,
      )}
    >
      <p className="text-sm font-semibold leading-snug text-gray-800 dark:text-white/90">
        {title}
      </p>
      <p className="mt-0.5 line-clamp-2 text-xs leading-snug text-muted-foreground-sm">
        {description}
      </p>
    </button>
  );
}