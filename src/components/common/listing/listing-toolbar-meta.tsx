"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { XIcon } from "@/icons";

export interface ListingToolbarChip {
  id: string;
  label: string;
  onRemove: () => void;
}

interface ListingToolbarMetaProps {
  clearFiltersLabel?: string;
  onClearFilters?: () => void;
  showClear?: boolean;
  removeFilterLabel: string;
  activeChips?: ListingToolbarChip[];
}

export default function ListingToolbarMeta({
  clearFiltersLabel,
  onClearFilters,
  showClear,
  removeFilterLabel,
  activeChips = [],
}: ListingToolbarMetaProps) {
  const hasChips = activeChips.length > 0;
  const hasClear = Boolean(showClear && onClearFilters && clearFiltersLabel);

  if (!hasChips && !hasClear) {
    return null;
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {hasClear ? (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-8 text-brand-emphasis-muted"
          onClick={onClearFilters}
        >
          {clearFiltersLabel}
        </Button>
      ) : null}
      {activeChips.map((chipItem) => (
        <Badge
          key={chipItem.id}
          variant="light"
          color="gray"
          className="gap-1 rounded-full pe-1"
        >
          {chipItem.label}
          <button
            type="button"
            className="rounded-full p-0.5 hover:bg-gray-200 dark:hover:bg-white/10"
            onClick={chipItem.onRemove}
            aria-label={removeFilterLabel}
          >
            <XIcon className="size-3" />
          </button>
        </Badge>
      ))}
    </div>
  );
}