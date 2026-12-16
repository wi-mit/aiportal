"use client";

import { Input } from "@/components/ui/input";
import { SearchIcon, XIcon } from "@/icons";

interface ListingToolbarSearchProps {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  clearSearchLabel: string;
  className?: string;
}

export default function ListingToolbarSearch({
  value,
  onChange,
  placeholder,
  clearSearchLabel,
  className,
}: ListingToolbarSearchProps) {
  return (
    <div
      className={
        className ??
        "min-w-0 flex-1 basis-full sm:min-w-56 sm:basis-64"
      }
    >
      <div className="relative">
        <SearchIcon className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-gray-400" />
        <Input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          aria-label={placeholder}
          className="h-11 rounded-md ps-9 pe-9"
        />
        {value.trim() ? (
          <button
            type="button"
            className="absolute end-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
            onClick={() => onChange("")}
            aria-label={clearSearchLabel}
          >
            <XIcon className="size-4" />
          </button>
        ) : null}
      </div>
    </div>
  );
}