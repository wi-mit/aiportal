import { cn } from "@/utils";
import type { ReactNode } from "react";

interface ListingToolbarRootProps {
  children: ReactNode;
  meta?: ReactNode;
  /** When true, omits bottom margin (toolbar rendered inside ListingTableShell). */
  embedded?: boolean;
}

export default function ListingToolbarRoot({
  children,
  meta,
  embedded = false,
}: ListingToolbarRootProps) {
  return (
    <div className={cn("space-y-3", !embedded && "mb-4")}>
      <div className="flex flex-wrap items-center gap-3 sm:gap-4">{children}</div>
      {meta}
    </div>
  );
}