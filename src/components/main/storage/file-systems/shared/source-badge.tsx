"use client";

import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import type { StorageSourceProvider } from "../mock/types";

export default function FileSystemSourceBadge({
  source,
}: {
  source: StorageSourceProvider;
}) {
  const t = useTranslations("fileSystems.listing");
  const label =
    source === "aiportal" ? t("aiportal") : t("nationalHypercloud");
  return (
    <span
      className={cn(
        "inline-flex rounded-md border px-2 py-0.5 text-xs font-medium",
        source === "aiportal"
          ? "border-brand-cyan-200 bg-brand-cyan-50 text-brand-800 dark:border-brand-cyan-800 dark:bg-brand-cyan-950/40"
          : "border-gray-200 bg-gray-50 text-muted-foreground-sm dark:border-gray-700 dark:bg-white/5",
      )}
    >
      {label}
    </span>
  );
}