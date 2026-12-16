import { cn } from "@/utils";
import type { ReactNode } from "react";

interface ListingFilterLabelProps {
  children: ReactNode;
  className?: string;
}

export default function ListingFilterLabel({
  children,
  className,
}: ListingFilterLabelProps) {
  return (
    <span
      className={cn(
        "mb-1 block text-xs font-medium text-muted-foreground",
        className,
      )}
    >
      {children}
    </span>
  );
}