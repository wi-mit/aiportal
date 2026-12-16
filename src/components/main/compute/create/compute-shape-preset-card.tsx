"use client";

import {
  formatCpuMemory,
  formatGpuConfig,
  type ComputeShape,
} from "@/components/main/compute/catalog/compute-shapes";
import { RadioGroupItem } from "@/components/ui/radio-group";
import { CheckCircleIcon } from "@/icons";
import { cn } from "@/utils";

interface ComputeShapePresetCardProps {
  shape: ComputeShape;
  selected: boolean;
  ariaLabel?: string;
}

export default function ComputeShapePresetCard({
  shape,
  selected,
  ariaLabel,
}: ComputeShapePresetCardProps) {
  return (
    <label
      className={cn(
        "relative block cursor-pointer rounded-md border p-2.5 pe-8 transition-[border-color,background-color] duration-200 motion-reduce:transition-none hover:border-brand-300 dark:hover:border-brand-500/50",
        selected
          ? "border-brand-500 bg-brand-50/40 ring-2 ring-brand-500/20 dark:border-brand-400 dark:bg-brand-500/10"
          : "border-gray-200 dark:border-gray-700",
      )}
    >
      <span className="absolute size-px overflow-hidden whitespace-nowrap border-0 p-0 opacity-0">
        <RadioGroupItem
          value={shape.id}
          className="size-4 border-0 shadow-none"
          aria-label={ariaLabel ?? shape.displayName}
        />
      </span>
      {selected ? (
        <CheckCircleIcon
          className="pointer-events-none absolute end-2 top-2 z-1 size-4 text-brand-emphasis"
          aria-hidden
        />
      ) : null}
      <p className="text-sm leading-5 font-semibold text-gray-900 dark:text-white/90">
        {shape.displayName}
      </p>
      <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">
        {formatGpuConfig(shape)} · {formatCpuMemory(shape)}
      </p>
    </label>
  );
}