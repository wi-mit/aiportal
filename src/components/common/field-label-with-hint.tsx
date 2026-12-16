"use client";

import { FieldLabel } from "@/components/ui/field";
import { Label } from "@/components/ui/label";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { InfoCircleIcon } from "@/icons";
import { cn } from "@/utils";

const hintTriggerClass =
  "inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md text-gray-400 hover:text-gray-600 dark:text-gray-400 dark:hover:text-gray-300";

interface HintTooltipProps {
  hint: string;
  className?: string;
}

export function HintTooltip({ hint, className }: HintTooltipProps) {
  return (
    <Tooltip>
      <TooltipTrigger type="button" className={cn(hintTriggerClass, className)} aria-label={hint}>
        <InfoCircleIcon className="size-4" />
      </TooltipTrigger>
      <TooltipContent side="top" multiline className="max-w-xs text-start sm:max-w-sm">
        {hint}
      </TooltipContent>
    </Tooltip>
  );
}

interface FieldLabelWithHintProps {
  label: string;
  hint: string;
  htmlFor?: string;
  required?: boolean;
  className?: string;
  useFieldLabel?: boolean;
}

export default function FieldLabelWithHint({
  label,
  hint,
  htmlFor,
  required,
  className,
  useFieldLabel = true,
}: FieldLabelWithHintProps) {
  return (
    <div className={cn("flex items-center gap-1.5", className)}>
      {useFieldLabel ? (
        <FieldLabel htmlFor={htmlFor} className="mb-0 w-auto">
          {label}
          {required ? <span className="text-brand-magenta-500 ms-0.5">*</span> : null}
        </FieldLabel>
      ) : (
        <Label htmlFor={htmlFor} className={cn("mb-0", className)}>
          {label}
          {required ? <span className="text-brand-magenta-500 ms-0.5">*</span> : null}
        </Label>
      )}
      <HintTooltip hint={hint} />
    </div>
  );
}