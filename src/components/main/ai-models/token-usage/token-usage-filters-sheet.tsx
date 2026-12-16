"use client";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useTranslations } from "next-intl";
import type { TokenUsageFilters } from "./token-usage-data";

interface TokenUsageFiltersSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  filters: TokenUsageFilters;
  onChange: (filters: TokenUsageFilters) => void;
}

export default function TokenUsageFiltersSheet({
  open,
  onOpenChange,
  filters,
  onChange,
}: TokenUsageFiltersSheetProps) {
  const t = useTranslations("aiModels.tokenUsage.filters");

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-md">
        <SheetHeader>
          <SheetTitle className="text-brand-emphasis">{t("title")}</SheetTitle>
        </SheetHeader>
        <div className="mt-6 space-y-4">
          <label className="flex items-start gap-3 text-sm text-gray-700 dark:text-gray-300">
            <Checkbox
              checked={filters.runningOnly}
              onCheckedChange={(v) => onChange({ ...filters, runningOnly: Boolean(v) })}
            />
            <span>
              <span className="font-medium text-gray-800 dark:text-white/90">
                {t("runningOnly")}
              </span>
              <span className="mt-0.5 block text-muted-foreground-sm">{t("runningOnlyHint")}</span>
            </span>
          </label>
          <Button
            type="button"
            className="w-full"
            onClick={() => onOpenChange(false)}
          >
            {t("apply")}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}