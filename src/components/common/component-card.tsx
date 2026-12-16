"use client";

import { HintTooltip } from "@/components/common/field-label-with-hint";
import { cn } from "@/utils";

interface ComponentCardProps {
  title: string;
  children: React.ReactNode;
  className?: string;
  desc?: string;
  titleHint?: string;
  headerAction?: React.ReactNode;
  bodyClassName?: string;
  bodyInnerClassName?: string;
}

const ComponentCard: React.FC<ComponentCardProps> = ({
  title,
  children,
  className = "",
  desc = "",
  titleHint,
  headerAction,
  bodyClassName,
  bodyInnerClassName,
}) => {
  const showDesc = Boolean(desc) && !titleHint;

  return (
    <div
      className={cn(
        "flex min-w-0 flex-col overflow-hidden rounded-md border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/3",
        className,
      )}
    >
      <div className="shrink-0 px-4 py-4 sm:px-6 sm:py-5">
        <div className="flex min-w-0 flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <h3 className="text-base font-medium text-gray-800 dark:text-white/90">
                {title}
              </h3>
              {titleHint ? <HintTooltip hint={titleHint} /> : null}
            </div>
            {showDesc ? (
              <p className="mt-1 break-words text-muted-foreground-sm">{desc}</p>
            ) : null}
          </div>
          {headerAction ? (
            <div className="shrink-0">{headerAction}</div>
          ) : null}
        </div>
      </div>

      <div
        className={cn(
          "min-w-0 border-t border-gray-100 p-4 sm:p-6 dark:border-gray-800",
          bodyClassName,
        )}
      >
        <div className={cn("space-y-6", bodyInnerClassName)}>{children}</div>
      </div>
    </div>
  );
};

export default ComponentCard;