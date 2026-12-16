import type { ReactNode } from "react";
import { cn } from "@/utils";

interface AiListEmptyStateProps {
  message: string;
  action?: ReactNode;
  className?: string;
}

export default function AiListEmptyState({
  message,
  action,
  className,
}: AiListEmptyStateProps) {
  return (
    <div
      className={cn(
        "rounded-md border border-dashed border-gray-300 p-12 text-center dark:border-gray-700",
        className,
      )}
    >
      <p className="text-muted-foreground-sm">{message}</p>
      {action ? <div className="mt-4 flex justify-center">{action}</div> : null}
    </div>
  );
}
