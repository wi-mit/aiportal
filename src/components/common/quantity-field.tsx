"use client";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { MinusIcon, PlusIcon } from "@/icons";
import { cn } from "@/utils";

interface QuantityFieldProps {
  label: string;
  value: number;
  unit?: string;
  min?: number;
  max?: number;
  onChange: (value: number) => void;
  className?: string;
}

export default function QuantityField({
  label,
  value,
  unit,
  min = 0,
  max = 999,
  onChange,
  className,
}: QuantityFieldProps) {
  const decrement = () => onChange(Math.max(min, value - 1));
  const increment = () => onChange(Math.min(max, value + 1));

  return (
    <div className={cn("space-y-2", className)}>
      <Label className="text-sm font-medium text-muted-foreground">
        {label}
      </Label>
      <div className="flex h-11 items-center justify-between rounded-md border border-gray-200 bg-white px-2 dark:border-gray-700 dark:bg-gray-900">
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          className="shrink-0 text-gray-600 dark:text-gray-400"
          onClick={decrement}
          disabled={value <= min}
          aria-label={`Decrease ${label}`}
        >
          <MinusIcon className="size-4" />
        </Button>
        <span className="text-sm font-medium text-gray-800 tabular-nums dark:text-white/90">
          {value}
          {unit ? (
            <span className="font-normal text-muted-foreground">
              {" "}
              {unit}
            </span>
          ) : null}
        </span>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          className="shrink-0 text-gray-600 dark:text-gray-400"
          onClick={increment}
          disabled={value >= max}
          aria-label={`Increase ${label}`}
        >
          <PlusIcon className="size-4" />
        </Button>
      </div>
    </div>
  );
}
