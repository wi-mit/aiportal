"use client";

import { cn } from "@/utils";
import { listingTableSortButtonClass } from "./listing-classes";

interface ListingSortHeaderProps {
  label: string;
  active: boolean;
  direction: "asc" | "desc";
  onClick: () => void;
}

export default function ListingSortHeader({
  label,
  active,
  direction,
  onClick,
}: ListingSortHeaderProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        listingTableSortButtonClass,
        active && "text-brand-emphasis-muted",
      )}
    >
      {label}
      {active ? (
        <span className="text-xs" aria-hidden>
          {direction === "asc" ? "↑" : "↓"}
        </span>
      ) : null}
    </button>
  );
}