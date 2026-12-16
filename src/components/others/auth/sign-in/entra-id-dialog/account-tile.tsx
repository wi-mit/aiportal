"use client";

import { cn } from "@/utils";
import type { AccountTileProps } from "./types";

export default function AccountTile({
  account,
  selected,
  onSelect,
}: AccountTileProps) {
  const initials = account.name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("");

  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        "flex w-full items-center gap-3 rounded-md border px-3 py-3 text-start transition-colors",
        selected
          ? "border-brand-500 bg-brand-50 ring-3 ring-brand-500/20"
          : "border-gray-200 bg-white hover:bg-gray-50",
      )}
    >
      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-500 text-sm font-semibold text-white">
        {initials}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-medium text-gray-800">
          {account.name}
        </span>
        <span className="block truncate text-xs text-gray-500">
          {account.email}
        </span>
        <span className="block truncate text-xs text-gray-400">
          {account.tenant}
        </span>
      </span>
    </button>
  );
}
