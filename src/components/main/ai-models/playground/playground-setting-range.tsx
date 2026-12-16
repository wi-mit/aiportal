"use client";

import FieldLabelWithHint from "@/components/common/field-label-with-hint";
import { Slider } from "@/components/ui/slider";

interface PlaygroundSettingRangeProps {
  label: string;
  helper: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (v: number) => void;
}

export default function PlaygroundSettingRange({
  label,
  helper,
  min,
  max,
  step,
  value,
  onChange,
}: PlaygroundSettingRangeProps) {
  return (
    <div className="min-w-0 w-full space-y-2">
      <div className="flex min-w-0 items-center justify-between gap-2">
        <FieldLabelWithHint label={label} hint={helper} useFieldLabel={false} className="min-w-0" />
        <span className="shrink-0 text-xs font-medium text-brand-emphasis">{value}</span>
      </div>
      <div className="px-2.5">
        <Slider
          min={min}
          max={max}
          step={step}
          value={[value]}
          onValueChange={(vals) => {
            const next = Array.isArray(vals) ? vals[0] : vals;
            if (typeof next === "number") {
              onChange(next);
            }
          }}
        />
      </div>
    </div>
  );
}