"use client";

import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { cn } from "@/utils";
import type { ReactNode } from "react";

export interface ChoiceTileOption {
  value: string;
  title: string;
  description?: string;
  icon?: ReactNode;
}

interface ChoiceTileFieldProps {
  label: string;
  value: string;
  onValueChange: (value: string) => void;
  options: ChoiceTileOption[];
  className?: string;
  headerAction?: ReactNode;
}

export default function ChoiceTileField({
  label,
  value,
  onValueChange,
  options,
  className,
  headerAction,
}: ChoiceTileFieldProps) {
  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Label className="text-sm font-medium text-muted-foreground">
          {label}
        </Label>
        {headerAction}
      </div>
      <RadioGroup
        value={value}
        onValueChange={onValueChange}
        className="grid gap-3 sm:grid-cols-2"
      >
        {options.map((option) => (
          <label
            key={option.value}
            className={cn(
              "flex cursor-pointer items-start gap-3 rounded-md border p-4 transition-colors",
              value === option.value
                ? "border-brand-500 bg-brand-50/60 dark:border-brand-400 dark:bg-brand-500/10"
                : "border-gray-200 bg-white hover:border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:hover:border-gray-600",
            )}
          >
            <RadioGroupItem value={option.value} className="mt-1 shrink-0" />
            {option.icon ? (
              <span
                className={cn(
                  "flex size-10 shrink-0 items-center justify-center rounded-md [&>svg]:size-5",
                  value === option.value
                    ? "bg-brand-100 text-brand-500 dark:bg-brand-500/20 dark:text-brand-200"
                    : "bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400",
                )}
              >
                {option.icon}
              </span>
            ) : null}
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold text-gray-800 dark:text-white/90">
                {option.title}
              </span>
              {option.description ? (
                <span className="mt-1 block text-xs leading-5 text-muted-foreground">
                  {option.description}
                </span>
              ) : null}
            </span>
          </label>
        ))}
      </RadioGroup>
    </div>
  );
}
