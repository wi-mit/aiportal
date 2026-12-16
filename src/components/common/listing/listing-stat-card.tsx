import { Badge } from "@/components/ui/badge";
import { cn } from "@/utils";
import type { ReactNode } from "react";

interface ListingStatCardProps {
  title: string;
  value: number;
  description?: string;
  icon: ReactNode;
  badge?: { label: string; color: "operational" | "gray" | "warning" };
  active?: boolean;
  onClick?: () => void;
}

export default function ListingStatCard({
  title,
  value,
  description,
  icon,
  badge,
  active,
  onClick,
}: ListingStatCardProps) {
  const interactive = Boolean(onClick);
  const descriptionText = description?.trim();

  return (
    <button
      type="button"
      disabled={!interactive}
      onClick={onClick}
      className={cn(
        "flex h-full w-full min-h-[7.25rem] flex-col rounded-md border border-gray-200 bg-white p-4 text-start transition-colors dark:border-gray-800 dark:bg-white/3",
        interactive &&
          "cursor-pointer hover:border-brand-300 focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-brand-500/20 dark:hover:border-brand-500/40",
        active && "border-brand-400 ring-2 ring-brand-500/15 dark:border-brand-500/50",
        !interactive && "cursor-default",
      )}
    >
      <div className="flex w-full items-start justify-between gap-2 text-start">
        <p className="text-start text-sm font-medium text-muted-foreground">
          {title}
        </p>
        <span className="text-icon-emphasis shrink-0 [&>svg]:size-5">
          {icon}
        </span>
      </div>
      <p className="kpi-value-duco text-brand-emphasis mt-2 text-start text-2xl">
        {value}
      </p>
      <div
        className={cn(
          "mt-auto flex min-h-[1.25rem] min-w-0 items-center gap-2 pt-2",
          badge && descriptionText ? "justify-between" : "",
        )}
      >
        {descriptionText ? (
          <p className="min-w-0 flex-1 text-pretty text-muted-foreground-xs">
            {descriptionText}
          </p>
        ) : null}
        {badge ? (
          <Badge
            variant="light"
            color={badge.color}
            size="sm"
            className="shrink-0 rounded-full"
          >
            <span
              className={cn(
                "me-1 size-1.5 rounded-full",
                badge.color === "operational" && "bg-brand-magenta-500",
                badge.color === "gray" && "bg-gray-400",
                badge.color === "warning" && "bg-brand-600",
              )}
              aria-hidden
            />
            {badge.label}
          </Badge>
        ) : null}
      </div>
    </button>
  );
}