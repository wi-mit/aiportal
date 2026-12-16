import { cn } from "@/utils";
import type { ReactNode } from "react";

interface SectionCardProps {
  title?: string;
  description?: string;
  children: ReactNode;
  className?: string;
  headerAside?: ReactNode;
  compact?: boolean;
}

export default function SectionCard({
  title,
  description,
  children,
  className,
  headerAside,
  compact = false,
}: SectionCardProps) {
  return (
    <section
      className={cn(
        "flex min-h-0 flex-col rounded-md border border-gray-200 bg-white lg:h-full dark:border-gray-800 dark:bg-white/3",
        compact && "rounded-md",
        className,
      )}
    >
      {title ? (
        <div
          className={cn(
            "flex shrink-0 flex-col gap-3 border-b border-gray-200 sm:flex-row sm:items-start sm:justify-between dark:border-gray-800",
            compact ? "min-h-14 px-4 py-3" : "min-h-16 px-6 py-4",
          )}
        >
          <div className="min-w-0 flex-1">
            <h2
              className={cn(
                "min-w-0 break-words leading-tight font-semibold text-brand-emphasis",
                compact ? "text-sm" : "text-lg",
              )}
            >
              {title}
            </h2>
            {description ? (
              <p
                className={cn(
                  "text-muted-foreground",
                  compact ? "mt-0.5 text-xs" : "mt-1 text-sm",
                )}
              >
                {description}
              </p>
            ) : null}
          </div>
          {headerAside ? (
            <div className="flex shrink-0 items-center self-start">{headerAside}</div>
          ) : null}
        </div>
      ) : null}
      <div className={cn("min-h-0 flex-1", compact ? "p-4" : "p-6")}>{children}</div>
    </section>
  );
}
