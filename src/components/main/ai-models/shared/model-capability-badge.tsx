"use client";

import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import type { ModelCapability } from "../mock/types";

interface ModelCapabilityBadgeProps {
  capability: ModelCapability;
  className?: string;
}

export default function ModelCapabilityBadge({
  capability,
  className,
}: ModelCapabilityBadgeProps) {
  const t = useTranslations("aiModels.capabilities");

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border border-gray-200 bg-gray-50 px-2 py-0.5 text-xs font-medium text-gray-700 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300",
        className,
      )}
    >
      {t(capability)}
    </span>
  );
}
