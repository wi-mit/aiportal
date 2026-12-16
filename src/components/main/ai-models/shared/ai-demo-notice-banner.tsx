import { InfoCircleIcon } from "@/icons";
import { cn } from "@/utils";
import type { ReactNode } from "react";

interface AiDemoNoticeBannerProps {
  children: ReactNode;
  className?: string;
}

export default function AiDemoNoticeBanner({
  children,
  className,
}: AiDemoNoticeBannerProps) {
  return (
    <div
      className={cn(
        "mb-6 flex gap-3 rounded-md border border-brand-purple-200 bg-brand-purple-50/80 px-4 py-3 text-sm text-brand-purple-900 dark:border-brand-purple-500/30 dark:bg-brand-purple-500/10 dark:text-brand-purple-100",
        className,
      )}
      role="status"
    >
      <InfoCircleIcon className="size-5 shrink-0" aria-hidden />
      <p>{children}</p>
    </div>
  );
}
