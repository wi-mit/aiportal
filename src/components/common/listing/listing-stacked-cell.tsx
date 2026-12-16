import { listingTableEmphasisClass } from "@/components/common/listing/listing-classes";
import { cn } from "@/utils";
import type { ReactNode } from "react";

interface ListingStackedCellProps {
  primary: ReactNode;
  secondary?: ReactNode;
  primaryClassName?: string;
  secondaryClassName?: string;
}

export default function ListingStackedCell({
  primary,
  secondary,
  primaryClassName,
  secondaryClassName,
}: ListingStackedCellProps) {
  return (
    <div>
      <p className={cn(listingTableEmphasisClass, primaryClassName)}>{primary}</p>
      {secondary != null && secondary !== "" ? (
        <p className={cn("text-muted-foreground-xs", secondaryClassName)}>{secondary}</p>
      ) : null}
    </div>
  );
}