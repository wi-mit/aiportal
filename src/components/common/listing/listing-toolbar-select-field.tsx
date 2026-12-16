"use client";

import type { ReactNode } from "react";
import {
  Select,
  SelectContent,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/utils";
import { listingToolbarControlClass } from "./listing-classes";

interface ListingToolbarSelectFieldProps {
  value: string;
  onValueChange: (value: string) => void;
  placeholder: string;
  items?: { value: string; label: string }[];
  className?: string;
  triggerClassName?: string;
  children: ReactNode;
}

export default function ListingToolbarSelectField({
  value,
  onValueChange,
  placeholder,
  items,
  className,
  triggerClassName,
  children,
}: ListingToolbarSelectFieldProps) {
  return (
    <div className={className ?? "w-full min-w-36 sm:w-40"}>
      <Select
        items={items}
        value={value}
        onValueChange={(v) => v && onValueChange(v)}
      >
        <SelectTrigger
          className={cn(listingToolbarControlClass, "w-full", triggerClassName)}
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>{children}</SelectContent>
      </Select>
    </div>
  );
}